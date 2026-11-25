// 要約（API_SPEC 4節、ARCHITECTURE 4.3節。FR-S-1, FR-S-2, NFR-11）
import { Hono } from "hono";
import { runAI } from "../ai";
import { VISIBLE_COMMENT } from "../lib/comments";
import { VISIBLE_POST } from "../lib/communities";
import { apiError } from "../lib/errors";
import type { AppEnv } from "../lib/user";

/** 要約を作るコメント数の下限（FR-S-1） */
export const SUMMARY_MIN_COMMENTS = 5;
/** モデルに渡すコメントの文字数の目安。超えた分は古い順に残して切る */
const MAX_INPUT_CHARS = 8000;

const SYSTEM = [
  "あなたは掲示板の議論を要約する係です。",
  "投稿とコメントを読み、どんな意見が多いかを日本語で3文以内にまとめてください。",
  "要約だけを出力してください。",
].join("\n");

/** /api/posts/:id/summary */
export const summary = new Hono<AppEnv>().get("/", async (c) => {
  const postId = c.req.param("id")!;
  const db = c.env.DB;
  const post = await db
    .prepare(`SELECT p.title, p.body, p.comment_count FROM posts p WHERE p.id = ? AND ${VISIBLE_POST}`)
    .bind(postId)
    .first<{ title: string; body: string; comment_count: number }>();
  if (!post) return apiError(c, 404, "not_found", "投稿が見つかりません");
  const commentCount = post.comment_count;
  if (commentCount < SUMMARY_MIN_COMMENTS) return c.json({ summary: null, commentCount });

  const { results } = await db
    .prepare(`SELECT k.body FROM comments k WHERE k.post_id = ? AND ${VISIBLE_COMMENT} ORDER BY k.created_at, k.id`)
    .bind(postId)
    .all<{ body: string }>();
  let text = `タイトル：${post.title}\n本文：${post.body}\n\nコメント：`;
  for (const { body } of results) {
    if (text.length + body.length > MAX_INPUT_CHARS) break;
    text += `\n- ${body}`;
  }
  // コメント数が同じ間はキャッシュから返る（NFR-11）。要約は D1 に保存しない（ARCHITECTURE 4.3節）
  const result = await runAI(
    c.env,
    "summary",
    { messages: [{ role: "system", content: SYSTEM }, { role: "user", content: text }] },
    { ref: postId, cacheKey: `summary:${postId}:${commentCount}` },
  );
  const summaryText = result.ok ? result.text.trim() : "";
  // 失敗したときは要約の欄を出さない（FR-S-2）
  return c.json({ summary: summaryText || null, commentCount });
});
