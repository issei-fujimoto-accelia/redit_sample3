import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { call, HANAKO, resetDb, TARO } from "./api";

type Comment = {
  id: string;
  parentId: string | null;
  depth: number;
  body: string | null;
  deleted: boolean;
  author: { name: string; isMe: boolean } | null;
  isAi: boolean;
  aiModel: string | null;
  score: number;
  myVote: number;
  moderation: string;
  isNew: boolean;
  createdAt: string;
  replies: Comment[];
};

let postId = "";
beforeEach(async () => {
  await resetDb();
  const c = (await (await call("POST", "/api/communities", TARO, { name: "ねこ部" })).json()) as { id: string };
  const p = (await (await call("POST", `/api/communities/${c.id}/posts`, TARO, { title: "箱" })).json()) as { id: string };
  postId = p.id;
});

const comment = async (body: string, parentId: string | null = null, user = HANAKO, target = postId) => {
  const res = await call("POST", `/api/posts/${target}/comments`, user, { body, parentId });
  return { res, json: (await res.json()) as { comment: Comment; aiRequested: boolean; error?: { code: string } } };
};

const tree = async (user = TARO) =>
  ((await (await call("GET", `/api/posts/${postId}`, user)).json()) as { post: { commentCount: number }; comments: Comment[] });

describe("コメントの作成", () => {
  it("FR-K-1: 利用者は投稿にコメントを作成できる", async () => {
    const { res, json } = await comment("うちも同じです");
    expect(res.status).toBe(201);
    expect(json.aiRequested).toBe(false);
    expect(json.comment).toMatchObject({
      parentId: null,
      depth: 1,
      body: "うちも同じです",
      deleted: false,
      author: { name: "hanako", isMe: true },
      isAi: false,
      aiModel: null,
      score: 0,
      myVote: 0,
      replies: [],
    });
    expect((await tree()).post.commentCount).toBe(1);
  });

  it("FR-K-2: 利用者はコメントに返信を作成できる", async () => {
    const parent = (await comment("親")).json.comment;
    const { res, json } = await comment("返信", parent.id, TARO);
    expect(res.status).toBe(201);
    expect(json.comment).toMatchObject({ parentId: parent.id, depth: 2 });
  });

  it("FR-K-6, AC-19: 深さ8のコメントに返信を作成でき、投稿の詳細に表示される", async () => {
    let parent: string | null = null;
    for (let d = 1; d <= 8; d++) parent = (await comment(`深さ${d}`, parent)).json.comment.id;
    const { res, json } = await comment("深さ9", parent);
    expect(res.status).toBe(201);
    expect(json.comment.depth).toBe(9);
    let node = (await tree()).comments[0];
    for (let d = 2; d <= 9; d++) node = node.replies[0];
    expect(node).toMatchObject({ depth: 9, body: "深さ9" });
  });

  it("FR-K-2: 別の投稿のコメントへの返信は 400 invalid_parent になる", async () => {
    const other = (await comment("別")).json.comment;
    const c = (await (await call("POST", "/api/communities", TARO, { name: "別部" })).json()) as { id: string };
    const p2 = (await (await call("POST", `/api/communities/${c.id}/posts`, TARO, { title: "別" })).json()) as { id: string };
    const { res, json } = await comment("返信", other.id, TARO, p2.id);
    expect(res.status).toBe(400);
    expect(json.error?.code).toBe("invalid_parent");
  });

  it("FR-K-2: 返信先が空の文字列なら 400 validation_error になる", async () => {
    const { res, json } = await comment("返信", "");
    expect(res.status).toBe(400);
    expect(json.error?.code).toBe("validation_error");
  });

  it("FR-K-2: 削除済みや非表示のコメントへの返信は 400 invalid_parent になる", async () => {
    const a = (await comment("消す")).json.comment;
    await call("DELETE", `/api/comments/${a.id}`, HANAKO);
    expect((await comment("返信", a.id)).json.error?.code).toBe("invalid_parent");
    const b = (await comment("隠す")).json.comment;
    await env.DB.prepare("UPDATE comments SET moderation_status = 'hidden' WHERE id = ?").bind(b.id).run();
    expect((await comment("返信", b.id)).json.error?.code).toBe("invalid_parent");
  });

  it("FR-K-1: ない投稿と削除済みの投稿へのコメントは 404 になる", async () => {
    expect((await comment("x", null, HANAKO, "none")).res.status).toBe(404);
    await call("DELETE", `/api/posts/${postId}`, TARO);
    expect((await comment("x")).res.status).toBe(404);
  });
});

describe("コメントの表示", () => {
  it("FR-P-3: 投稿の取得で、コメントを古い順の入れ子で返す", async () => {
    const a = (await comment("A")).json.comment;
    const b = (await comment("B")).json.comment;
    await comment("A-1", a.id);
    await comment("A-2", a.id);
    await comment("B-1", b.id);
    const { comments } = await tree();
    expect(comments.map((c) => [c.body, c.replies.map((r) => r.body)])).toEqual([
      ["A", ["A-1", "A-2"]],
      ["B", ["B-1"]],
    ]);
  });

  it("FR-P-3: 非表示のコメントは表示しない。返信があれば本文を伏せて返信を残す", async () => {
    const a = (await comment("隠す・返信あり")).json.comment;
    await comment("返信", a.id);
    const b = (await comment("隠す・返信なし")).json.comment;
    await comment("残す");
    await env.DB.prepare("UPDATE comments SET moderation_status = 'hidden' WHERE id IN (?, ?)").bind(a.id, b.id).run();
    const { comments } = await tree();
    expect(comments.map((c) => [c.body, c.deleted, c.replies.map((r) => r.body)])).toEqual([
      [null, true, ["返信"]],
      ["残す", false, []],
    ]);
  });

  it("FR-P-5: 削除した投稿のコメントは表示しない", async () => {
    await comment("A");
    await call("DELETE", `/api/posts/${postId}`, TARO);
    expect((await call("GET", `/api/posts/${postId}`)).status).toBe(404);
  });
});

describe("コメントの削除", () => {
  it("FR-K-4: コメントの作成者はコメントを削除でき、返信のないコメントは表示しない", async () => {
    const a = (await comment("消す")).json.comment;
    await comment("残す");
    const res = await call("DELETE", `/api/comments/${a.id}`, HANAKO);
    expect(res.status).toBe(204);
    const t = await tree();
    expect(t.comments.map((c) => c.body)).toEqual(["残す"]);
    expect(t.post.commentCount).toBe(1);
  });

  it("FR-K-4: 作成者でない人の削除は 403、ないコメントと削除済みは 404 になる", async () => {
    const a = (await comment("x")).json.comment;
    expect((await call("DELETE", `/api/comments/${a.id}`, TARO)).status).toBe(403);
    await call("DELETE", `/api/comments/${a.id}`, HANAKO);
    expect((await call("DELETE", `/api/comments/${a.id}`, HANAKO)).status).toBe(404);
    expect((await call("DELETE", "/api/comments/none", HANAKO)).status).toBe(404);
  });

  it("FR-K-5: 返信があるコメントを削除したとき、本文を伏せて返信を残す", async () => {
    const a = (await comment("消す")).json.comment;
    await comment("返信", a.id, TARO);
    await call("DELETE", `/api/comments/${a.id}`, HANAKO);
    const [root] = (await tree()).comments;
    expect(root).toMatchObject({ id: a.id, deleted: true, body: null, author: null });
    expect(root.replies.map((r) => r.body)).toEqual(["返信"]);
  });

  it("FR-K-4: 削除した投稿のコメントは削除できない（404）", async () => {
    const a = (await comment("x")).json.comment;
    await call("DELETE", `/api/posts/${postId}`, TARO);
    expect((await call("DELETE", `/api/comments/${a.id}`, HANAKO)).status).toBe(404);
  });

  it("FR-K-4: 表示するコメントの数は、作成と削除のたびに数え直す", async () => {
    const a = (await comment("a")).json.comment;
    await comment("b");
    await comment("c", a.id);
    expect((await tree()).post.commentCount).toBe(3);
    await call("DELETE", `/api/comments/${a.id}`, HANAKO);
    expect((await tree()).post.commentCount).toBe(2);
  });

  it("FR-K-5: 返信もすべて削除されたコメントは表示しない", async () => {
    const a = (await comment("親")).json.comment;
    const r = (await comment("子", a.id)).json.comment;
    await call("DELETE", `/api/comments/${a.id}`, HANAKO);
    await call("DELETE", `/api/comments/${r.id}`, HANAKO);
    expect((await tree()).comments).toEqual([]);
  });
});

describe("返信の取得（GET /api/comments/:id/replies）", () => {
  const replies = async (id: string, user = TARO) => {
    const res = await call("GET", `/api/comments/${id}/replies`, user);
    return { res, json: (await res.json()) as { items: Comment[] } };
  };

  it("FR-A-9: 直下の表示する返信を古い順に返す（AI の返信が届いたかを画面が確かめる）", async () => {
    const { json: parent } = await comment("親");
    await comment("返信1", parent.comment.id);
    const { json: r2 } = await comment("返信2", parent.comment.id, TARO);
    await comment("孫", r2.comment.id);
    const { res, json } = await replies(parent.comment.id);
    expect(res.status).toBe(200);
    expect(json.items.map((c) => c.body)).toEqual(["返信1", "返信2"]);
    expect(json.items[1].author).toEqual({ name: "taro", isMe: true });
    expect(json.items.every((c) => c.replies.length === 0 && !c.isNew)).toBe(true);
  });

  it("削除した返信は含めない", async () => {
    const { json: parent } = await comment("親");
    const { json: r } = await comment("消す", parent.comment.id);
    await call("DELETE", `/api/comments/${r.comment.id}`, HANAKO);
    expect((await replies(parent.comment.id)).json.items).toEqual([]);
  });

  it("既読の時刻を動かさない（取り直しで新着の印を崩さない）", async () => {
    await tree(); // 一度開く
    const { json: parent } = await comment("親");
    await replies(parent.comment.id);
    const { comments: list } = await tree();
    expect(list.find((c) => c.id === parent.comment.id)?.isNew).toBe(true);
  });

  it("AI の返信を返し、非表示（拒否）の返信は含めない", async () => {
    const { json: parent } = await comment("親");
    const { json: hidden } = await comment("非表示にする", parent.comment.id);
    await env.DB.prepare("UPDATE comments SET moderation_status = 'hidden' WHERE id = ?").bind(hidden.comment.id).run();
    await env.DB.prepare(
      "INSERT INTO comments (id, post_id, parent_id, depth, author_id, body, is_ai, ai_model, moderation_status, created_at) VALUES ('ai1', ?, ?, 2, NULL, 'AI の答え', 1, '@cf/meta/llama-3.1-8b-instruct-fp8-fast', 'passed', ?)",
    )
      .bind(postId, parent.comment.id, Date.now())
      .run();
    const { json } = await replies(parent.comment.id);
    expect(json.items.map((c) => [c.body, c.isAi, c.aiModel, c.author])).toEqual([["AI の答え", true, "@cf/meta/llama-3.1-8b-instruct-fp8-fast", null]]);
  });

  it("非表示のコメントと、削除した投稿のコメントは 404", async () => {
    const { json: a } = await comment("非表示");
    await env.DB.prepare("UPDATE comments SET moderation_status = 'hidden' WHERE id = ?").bind(a.comment.id).run();
    expect((await replies(a.comment.id)).res.status).toBe(404);
    const { json: b } = await comment("投稿ごと消える");
    await call("DELETE", `/api/posts/${postId}`, TARO);
    expect((await replies(b.comment.id)).res.status).toBe(404);
  });

  it("コメントが見つからなければ 404", async () => {
    expect((await replies("missing")).res.status).toBe(404);
    const { json: parent } = await comment("親");
    await call("DELETE", `/api/comments/${parent.comment.id}`, HANAKO);
    expect((await replies(parent.comment.id)).res.status).toBe(404);
  });
});
