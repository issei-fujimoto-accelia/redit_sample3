// コメント（API_SPEC 4節。FR-K-1, FR-K-2, FR-K-4〜FR-K-6）
import { LIMITS } from "@board/shared";
import { Hono } from "hono";
import { z } from "zod";
import { findComment, recountComments, VISIBLE_COMMENT } from "../lib/comments";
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
  const post = await db.prepare(`SELECT p.id FROM posts p WHERE p.id = ? AND ${VISIBLE_POST}`).bind(postId).first();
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
  // モデレーションは 020、AI コメントは 023 で足す。それまでは判定済みとして保存する
  await db.batch([
    db
      .prepare(
        `INSERT INTO comments (id, post_id, parent_id, depth, author_id, body, moderation_status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'passed', ?)`,
      )
      .bind(id, postId, parentId, depth, c.var.user, body, Date.now()),
    recountComments(db, postId),
  ]);
  return c.json({ comment: (await findComment(db, c.var.user, id))!, aiRequested: false }, 201);
});

/** /api/comments/:id */
export const comments = new Hono<AppEnv>().delete("/:id", async (c) => {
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
