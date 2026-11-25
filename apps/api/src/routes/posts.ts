// 投稿とフィード（API_SPEC 4節。FR-P-1〜FR-P-5, FR-C-6, FR-H-1〜FR-H-3）
import { LIMITS } from "@board/shared";
import { Hono } from "hono";
import { z } from "zod";
import { isSync, moderate } from "../ai/moderation";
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
    const text = body ? `${title}\n\n${body}` : title; // タイトルと本文を判定する（FR-M-1）
    let status: "pending" | "passed" = "pending";
    let logId: string | null = null;
    if (isSync(c.env)) {
      // 同期方式：判定が済んでから保存する（FR-M-3）。失敗は未判定で受け付ける（FR-M-8）
      const verdict = await moderate(c.env, text, id);
      if (verdict.status === "rejected") {
        const details = verdict.category ? [{ category: verdict.category }] : undefined;
        return apiError(c, 422, "moderation_rejected", "この内容は投稿できませんでした", details);
      }
      status = verdict.status === "passed" ? "passed" : "pending";
      logId = verdict.logId;
    }
    const now = Date.now();
    await c.env.DB.batch([
      c.env.DB.prepare(
        `INSERT INTO posts (id, community_id, author_id, title, body, moderation_status, moderation_log_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(id, communityId, c.var.user, title, body, status, logId, now),
      // 作成者には既読として扱う（FR-R-7）
      markRead(c.env.DB, c.var.user, id, now),
    ]);
    if (!isSync(c.env)) {
      // 非同期方式：未判定で公開し、応答の後に判定する。不適切なら非表示（FR-M-6, FR-M-7, ADR-6）
      c.executionCtx.waitUntil(
        moderate(c.env, text, id).then(async (verdict) => {
          if (verdict.status === "failed") return; // 未判定のまま残す（FR-M-8）
          await c.env.DB.prepare("UPDATE posts SET moderation_status = ?, moderation_log_id = ? WHERE id = ?")
            .bind(verdict.status === "passed" ? "passed" : "hidden", verdict.logId, id)
            .run();
        }),
      );
    }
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
