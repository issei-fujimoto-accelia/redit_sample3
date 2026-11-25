// 投稿とフィード（API_SPEC 4節。FR-P-1〜FR-P-5, FR-C-6, FR-H-1〜FR-H-3）
import { LIMITS } from "@board/shared";
import { Hono } from "hono";
import { z } from "zod";
import { commentTree } from "../lib/comments";
import { findCommunity, VISIBLE_POST } from "../lib/communities";
import { apiError } from "../lib/errors";
import { findPost, markRead, ORDER_BY, queryPosts } from "../lib/posts";
import type { AppEnv } from "../lib/user";
import { PAGE_SIZE, pageQuery, trimmed, validate } from "../lib/validate";

const listQuery = pageQuery.extend({ sort: z.enum(["new", "top"]).default("new") });

const createBody = z.object({
  title: trimmed(LIMITS.postTitle, "タイトル"),
  body: trimmed(LIMITS.postBody, "本文").default(""),
});

const page = <T>(rows: T[]) => ({ items: rows.slice(0, PAGE_SIZE), hasNext: rows.length > PAGE_SIZE });

/** /api/communities/:id/posts */
export const communityPosts = new Hono<AppEnv>()
  .get("/", validate("query", listQuery), async (c) => {
    const id = c.req.param("id")!;
    if (!(await findCommunity(c.env.DB, c.var.user, id))) {
      return apiError(c, 404, "not_found", "コミュニティが見つかりません");
    }
    const { sort, page: n } = c.req.valid("query");
    const rows = await queryPosts(
      c.env.DB,
      c.var.user,
      `AND p.community_id = ?2 ${ORDER_BY[sort]} LIMIT ?3 OFFSET ?4`,
      id,
      PAGE_SIZE + 1,
      (n - 1) * PAGE_SIZE,
    );
    return c.json(page(rows));
  })
  .post("/", validate("json", createBody), async (c) => {
    const communityId = c.req.param("id")!;
    if (!(await findCommunity(c.env.DB, c.var.user, communityId))) {
      return apiError(c, 404, "not_found", "コミュニティが見つかりません");
    }
    const { title, body } = c.req.valid("json");
    const id = crypto.randomUUID();
    const now = Date.now();
    // モデレーションは 020 で足す。それまでは判定済みとして保存する
    await c.env.DB.batch([
      c.env.DB.prepare(
        `INSERT INTO posts (id, community_id, author_id, title, body, moderation_status, created_at)
         VALUES (?, ?, ?, ?, ?, 'passed', ?)`,
      ).bind(id, communityId, c.var.user, title, body, now),
      // 作成者には既読として扱う（FR-R-7）
      markRead(c.env.DB, c.var.user, id, now),
    ]);
    return c.json((await findPost(c.env.DB, c.var.user, id))!.post, 201);
  });

/** /api/home/posts：参加中のコミュニティの投稿（FR-H-1） */
export const homePosts = new Hono<AppEnv>().get("/", validate("query", listQuery), async (c) => {
  const { sort, page: n } = c.req.valid("query");
  const rows = await queryPosts(
    c.env.DB,
    c.var.user,
    `AND EXISTS (SELECT 1 FROM memberships m WHERE m.community_id = p.community_id AND m.user_id = ?1)
     ${ORDER_BY[sort]} LIMIT ?2 OFFSET ?3`,
    PAGE_SIZE + 1,
    (n - 1) * PAGE_SIZE,
  );
  return c.json(page(rows));
});

/** /api/posts/:id */
export const posts = new Hono<AppEnv>()
  .get("/:id", async (c) => {
    // 既読の時刻は取得の前に決める。取得中に作られたコメントを、次に開いたときに新着にするため
    const readAt = Date.now();
    const found = await findPost(c.env.DB, c.var.user, c.req.param("id"));
    if (!found) return apiError(c, 404, "not_found", "投稿が見つかりません");
    // 未読と新着は、この取得の前の既読の時刻で求め、取得の後に既読にする（API_SPEC 4節）
    const comments = await commentTree(c.env.DB, c.var.user, found.post.id, found.lastReadAt);
    await markRead(c.env.DB, c.var.user, found.post.id, readAt).run();
    return c.json({ post: found.post, comments });
  })
  .delete("/:id", async (c) => {
    const id = c.req.param("id");
    const row = await c.env.DB.prepare(`SELECT author_id FROM posts p WHERE p.id = ? AND ${VISIBLE_POST}`)
      .bind(id)
      .first<{ author_id: string }>();
    if (!row) return apiError(c, 404, "not_found", "投稿が見つかりません");
    if (row.author_id !== c.var.user) return apiError(c, 403, "forbidden", "作成者だけが削除できます");
    // 行は消さず deleted_at を入れる（DATA_DESIGN 4.2節）
    await c.env.DB.prepare("UPDATE posts SET deleted_at = ? WHERE id = ?").bind(Date.now(), id).run();
    return c.body(null, 204);
  });
