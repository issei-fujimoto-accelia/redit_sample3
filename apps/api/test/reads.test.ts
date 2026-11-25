import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { call, HANAKO, resetDb, TARO } from "./api";

type Post = { id: string; title: string; unread: boolean; newCommentCount: number };
type Comment = { id: string; body: string | null; isNew: boolean; replies: Comment[] };

let communityId = "";
beforeEach(async () => {
  await resetDb();
  const c = (await (await call("POST", "/api/communities", TARO, { name: "ねこ部" })).json()) as { id: string };
  communityId = c.id;
  await call("PUT", `/api/communities/${communityId}/membership`, HANAKO);
});

const createPost = async (user: string, title = "箱") =>
  ((await (await call("POST", `/api/communities/${communityId}/posts`, user, { title })).json()) as Post).id;
const comment = async (postId: string, user: string, body: string, parentId: string | null = null) =>
  ((await (await call("POST", `/api/posts/${postId}/comments`, user, { body, parentId })).json()) as { comment: Comment })
    .comment;
const open = async (postId: string, user: string) =>
  (await (await call("GET", `/api/posts/${postId}`, user)).json()) as { post: Post; comments: Comment[] };
const listed = async (user: string) =>
  ((await (await call("GET", `/api/communities/${communityId}/posts`, user)).json()) as { items: Post[] }).items;
/**
 * 時刻の順を確実にするため、既読の時刻を1分前に、それまでのコメントを2分前にずらす。
 * この後に作るコメントだけが、前回開いた後のコメントになる
 */
const backdateRead = async (postId: string, user: string) => {
  await env.DB.batch([
    env.DB.prepare("UPDATE post_reads SET last_read_at = last_read_at - 60000 WHERE post_id = ? AND user_id = ?").bind(postId, user),
    env.DB.prepare("UPDATE comments SET created_at = created_at - 120000 WHERE post_id = ?").bind(postId),
  ]);
};

describe("既読", () => {
  it("FR-R-1: 利用者が投稿を開いたとき、その投稿を既読にする", async () => {
    const id = await createPost(HANAKO);
    await open(id, TARO);
    const row = await env.DB.prepare("SELECT last_read_at FROM post_reads WHERE post_id = ? AND user_id = ?")
      .bind(id, TARO)
      .first<{ last_read_at: number }>();
    expect(row?.last_read_at).toBeTypeOf("number");
  });

  it("FR-R-2: 一覧で、開いていない投稿を未読にする", async () => {
    await createPost(HANAKO, "未読");
    expect((await listed(TARO)).map((p) => [p.title, p.unread])).toEqual([["未読", true]]);
  });

  it("FR-R-2, AC-17: 投稿を開いた後に一覧へ戻ると、その投稿は未読でなくなる", async () => {
    const id = await createPost(HANAKO);
    const before = await open(id, TARO);
    expect(before.post.unread).toBe(true); // 開く前の状態で返す
    expect((await listed(TARO))[0].unread).toBe(false);
  });

  it("FR-R-7: 利用者が作成した投稿は、その利用者には既読として扱う", async () => {
    await createPost(TARO);
    expect((await listed(TARO))[0].unread).toBe(false);
    const mine = (await (await call("GET", "/api/me/communities", TARO)).json()) as { items: { unreadCount: number }[] };
    expect(mine.items[0].unreadCount).toBe(0);
  });
});

describe("新着コメント", () => {
  it("FR-R-3, AC-18: 前回開いた後に追加されたコメントにだけ新着の印を付ける", async () => {
    const id = await createPost(HANAKO);
    await comment(id, HANAKO, "前");
    await open(id, TARO);
    await backdateRead(id, TARO);
    const after = await comment(id, HANAKO, "後");
    await comment(id, HANAKO, "後の返信", after.id);
    const { comments } = await open(id, TARO);
    expect(comments.map((c) => [c.body, c.isNew, c.replies.map((r) => r.isNew)])).toEqual([
      ["前", false, []],
      ["後", true, [true]],
    ]);
    // 開いた後は既読になり、もう一度開くと新着はない
    const again = await open(id, TARO);
    expect(again.comments.every((c) => !c.isNew)).toBe(true);
  });

  it("FR-R-3: 初めて開く（未読の）投稿のコメントには新着の印を付けない", async () => {
    const id = await createPost(HANAKO);
    await comment(id, HANAKO, "a");
    const { comments } = await open(id, TARO);
    expect(comments[0].isNew).toBe(false);
  });

  it("FR-R-7: 自分のコメントは新着にしない", async () => {
    const id = await createPost(HANAKO);
    await open(id, TARO);
    await backdateRead(id, TARO);
    await comment(id, TARO, "自分");
    const { comments } = await open(id, TARO);
    expect(comments[0].isNew).toBe(false);
  });

  it("FR-R-3, FR-R-4: AI コメントは新着に含め、削除済みのコメントは含めない", async () => {
    const id = await createPost(HANAKO, "既読");
    await open(id, TARO);
    await backdateRead(id, TARO);
    const parent = await comment(id, HANAKO, "親");
    await env.DB.prepare(
      `INSERT INTO comments (id, post_id, parent_id, depth, author_id, body, is_ai, ai_model, moderation_status, created_at)
       VALUES ('ai1', ?, ?, 2, NULL, 'AI の返信', 1, 'm', 'passed', ?)`,
    )
      .bind(id, parent.id, Date.now())
      .run();
    const removed = await comment(id, HANAKO, "消す");
    await call("DELETE", `/api/comments/${removed.id}`, HANAKO);
    await env.DB.prepare("UPDATE posts SET comment_count = 2 WHERE id = ?").bind(id).run();
    expect((await listed(TARO))[0].newCommentCount).toBe(2);
    const { comments } = await open(id, TARO);
    expect(comments.map((c) => [c.body, c.isNew, c.replies.map((r) => [r.body, r.isNew])])).toEqual([
      ["親", true, [["AI の返信", true]]],
    ]);
  });

  it("FR-R-4: 一覧の投稿に、新着コメントの数を表示する。未読の投稿では 0", async () => {
    const read = await createPost(HANAKO, "既読");
    const unread = await createPost(HANAKO, "未読");
    await open(read, TARO);
    await backdateRead(read, TARO);
    await comment(read, HANAKO, "1");
    await comment(read, HANAKO, "2");
    await comment(read, TARO, "自分");
    const hidden = await comment(read, HANAKO, "非表示");
    await env.DB.prepare("UPDATE comments SET moderation_status = 'hidden' WHERE id = ?").bind(hidden.id).run();
    await comment(unread, HANAKO, "x");
    const items = Object.fromEntries((await listed(TARO)).map((p) => [p.title, p.newCommentCount]));
    expect(items).toEqual({ 既読: 2, 未読: 0 });
  });
});
