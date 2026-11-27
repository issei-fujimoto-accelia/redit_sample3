// コメント（API_SPEC 4節。FR-K-1, FR-K-2, FR-K-4〜FR-K-6）
import { LIMITS } from "@board/shared";
import { Hono } from "hono";
import { z } from "zod";
import { createAiComment, mentionsAi } from "../ai/comment";
import { isSync, moderate } from "../ai/moderation";
import { directReplies, findComment, recountComments, VISIBLE_COMMENT } from "../lib/comments";
import { VISIBLE_POST } from "../lib/communities";
import { apiError } from "../lib/errors";
import type { AppEnv } from "../lib/user";
import { trimmed, validate } from "../lib/validate";

const createBody = z.object({
  body: trimmed(LIMITS.commentBody, "コメント"),
  parentId: z.string().min(1).nullable().default(null),
});

/** /api/posts/:id/comments */
export const postComments = new Hono<AppEnv>().post("/", validate("json", createBody), async (c) => {
  const postId = c.req.param("id")!;
  const db = c.env.DB;
  const post = await db
    .prepare(`SELECT p.id, p.title, p.body FROM posts p WHERE p.id = ? AND ${VISIBLE_POST}`)
    .bind(postId)
    .first<{ id: string; title: string; body: string }>();
  if (!post) return apiError(c, 404, "not_found", "投稿が見つかりません");
  const { body, parentId } = c.req.valid("json");
  let depth = 1;
  if (parentId) {
    // 返信先は同じ投稿の表示するコメントに限る（DATA_DESIGN 2節）
    const parent = await db
      .prepare(`SELECT k.depth FROM comments k WHERE k.id = ? AND k.post_id = ? AND ${VISIBLE_COMMENT}`)
      .bind(parentId, postId)
      .first<{ depth: number }>();
    if (!parent) return apiError(c, 400, "invalid_parent", "返信先のコメントが見つかりません", [{ field: "parentId" }]);
    depth = parent.depth + 1; // 深さの上限は設けない（FR-K-6）
  }
  const id = crypto.randomUUID();
  let status: "pending" | "passed" = "pending";
  let logId: string | null = null;
  if (isSync(c.env)) {
    // 同期方式：判定が済んでから保存する（FR-M-3）。失敗は未判定で受け付ける（FR-M-8）
    const verdict = await moderate(c.env, body, id);
    if (verdict.status === "rejected") {
      const details = verdict.category ? [{ category: verdict.category }] : undefined;
      return apiError(c, 422, "moderation_rejected", "この内容は送信できませんでした", details);
    }
    status = verdict.status === "passed" ? "passed" : "pending";
    logId = verdict.logId;
  }
  await db.batch([
    db
      .prepare(
        `INSERT INTO comments (id, post_id, parent_id, depth, author_id, body, moderation_status, moderation_log_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(id, postId, parentId, depth, c.var.user, body, status, logId, Date.now()),
    recountComments(db, postId),
  ]);
  // 「@ai」を含むなら、応答の後に AI コメントを作る（FR-A-1, FR-A-3, ADR-6）
  const aiRequested = mentionsAi(body);
  if (!isSync(c.env) || aiRequested) {
    // 応答の後の AI の呼び出しは1つの処理で順に行う。並列にすると aiGatewayLogId を取り違える（ADR-5）
    c.executionCtx.waitUntil(
      (async () => {
        if (!isSync(c.env)) {
          // 非同期方式：未判定で公開し、応答の後に判定する。不適切なら非表示にして数え直す（FR-M-6, FR-M-7）
          const verdict = await moderate(c.env, body, id);
          if (verdict.status !== "failed") {
            await db.batch([
              db
                .prepare("UPDATE comments SET moderation_status = ?, moderation_log_id = ? WHERE id = ?")
                .bind(verdict.status === "passed" ? "passed" : "hidden", verdict.logId, id),
              recountComments(db, postId),
            ]);
          }
          // 非表示にしたコメントには AI コメントを作らない
          if (verdict.status === "rejected") return;
        }
        if (aiRequested) {
          await createAiComment(c.env, { postId, postTitle: post.title, postBody: post.body, commentId: id, depth, body });
        }
      })(),
    );
  }
  return c.json({ comment: (await findComment(db, c.var.user, id))!, aiRequested }, 201);
});

/** /api/comments/:id */
export const comments = new Hono<AppEnv>()
  .get("/:id/replies", async (c) => {
    const id = c.req.param("id");
    const db = c.env.DB;
    const found = await db
      .prepare(`SELECT k.id FROM comments k JOIN posts p ON p.id = k.post_id WHERE k.id = ? AND ${VISIBLE_COMMENT} AND ${VISIBLE_POST}`)
      .bind(id)
      .first();
    if (!found) return apiError(c, 404, "not_found", "コメントが見つかりません");
    return c.json({ items: await directReplies(db, c.var.user, id) });
  })
  .delete("/:id", async (c) => {
  const id = c.req.param("id");
  const db = c.env.DB;
  const row = await db
    .prepare(
      `SELECT k.author_id, k.post_id FROM comments k JOIN posts p ON p.id = k.post_id
       WHERE k.id = ? AND ${VISIBLE_COMMENT} AND ${VISIBLE_POST}`,
    )
    .bind(id)
    .first<{ author_id: string | null; post_id: string }>();
  if (!row) return apiError(c, 404, "not_found", "コメントが見つかりません");
  if (row.author_id !== c.var.user) return apiError(c, 403, "forbidden", "作成者だけが削除できます");
  // 行は消さず deleted_at を入れる。表示するコメントの数を同じ batch で減らす（DATA_DESIGN 4.2節、4.3節）
  await db.batch([
    db.prepare("UPDATE comments SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL").bind(Date.now(), id),
    recountComments(db, row.post_id),
  ]);
  return c.body(null, 204);
});
