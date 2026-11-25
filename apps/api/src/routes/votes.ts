// 投票（API_SPEC 4節。FR-V-1〜FR-V-5）
import { Hono } from "hono";
import { recordFeedback } from "../ai/feedback";
import { z } from "zod";
import { VISIBLE_COMMENT } from "../lib/comments";
import { VISIBLE_POST } from "../lib/communities";
import { apiError } from "../lib/errors";
import type { AppEnv } from "../lib/user";
import { validate } from "../lib/validate";

const voteBody = z.object({
  targetType: z.enum(["post", "comment"]),
  targetId: z.string().min(1),
  value: z.union([z.literal(1), z.literal(-1)]),
});

/** 対象が表示されるか。コメントは投稿も表示されること */
const TARGET_EXISTS = {
  post: `SELECT 1 FROM posts p WHERE p.id = ? AND ${VISIBLE_POST}`,
  comment: `SELECT 1 FROM comments k JOIN posts p ON p.id = k.post_id WHERE k.id = ? AND ${VISIBLE_COMMENT} AND ${VISIBLE_POST}`,
} as const;

const TABLE = { post: "posts", comment: "comments" } as const;

export const votes = new Hono<AppEnv>().post("/", validate("json", voteBody), async (c) => {
  const { targetType, targetId, value } = c.req.valid("json");
  const db = c.env.DB;
  if (!(await db.prepare(TARGET_EXISTS[targetType]).bind(targetId).first())) {
    return apiError(c, 404, "not_found", "投票の対象が見つかりません");
  }
  const current = await db
    .prepare("SELECT value FROM votes WHERE target_type = ? AND target_id = ? AND user_id = ?")
    .bind(targetType, targetId, c.var.user)
    .first<{ value: number }>();
  // 同じ向きなら取り消し（FR-V-3）、なしか逆なら、その向きにする（FR-V-1, FR-V-4）
  const myVote = current?.value === value ? 0 : value;
  const save =
    myVote === 0
      ? db
          .prepare("DELETE FROM votes WHERE target_type = ? AND target_id = ? AND user_id = ?")
          .bind(targetType, targetId, c.var.user)
      : db
          .prepare(
            `INSERT INTO votes (target_type, target_id, user_id, value, updated_at) VALUES (?, ?, ?, ?, ?)
             ON CONFLICT (target_type, target_id, user_id) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
          )
          .bind(targetType, targetId, c.var.user, myVote, Date.now());
  // 投票の保存とスコアの更新を1回の batch にする。スコアは投票の合計で数え直す（DATA_DESIGN 4.3節）
  const [, , scored] = await db.batch([
    save,
    db
      .prepare(
        `UPDATE ${TABLE[targetType]} SET score =
           (SELECT COALESCE(SUM(value), 0) FROM votes WHERE target_type = ?1 AND target_id = ?2) WHERE id = ?2`,
      )
      .bind(targetType, targetId),
    db.prepare(`SELECT score FROM ${TABLE[targetType]} WHERE id = ?`).bind(targetId),
  ]);
  const score = (scored.results[0] as { score: number }).score;
  // AI コメントへの投票なら、応答の後に評価を記録する。取り消しでは書き換えない（FR-A-8、ADR-9）
  if (targetType === "comment" && myVote !== 0) {
    const ai = await db
      .prepare("SELECT ai_log_id FROM comments WHERE id = ? AND is_ai = 1 AND ai_log_id IS NOT NULL")
      .bind(targetId)
      .first<{ ai_log_id: string }>();
    if (ai) c.executionCtx.waitUntil(recordFeedback(c.env, ai.ai_log_id, myVote));
  }
  return c.json({ score, myVote: myVote as 1 | -1 | 0 });
});
