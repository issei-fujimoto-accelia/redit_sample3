// AI コメント（FR-A-1, FR-A-3〜FR-A-5, FR-A-7、ARCHITECTURE 4.4節、ADR-7）
import { LIMITS } from "@board/shared";
import { recountComments } from "../lib/comments";
import { runAI } from "./index";

/** 「@ai」を含むか（FR-A-1）。メールアドレスやドメインの一部（x@ai.com など）は含めない */
export const mentionsAi = (body: string) => /(^|[^\w@.])@ai(?![\w@]|\.\w)/i.test(body);

const SYSTEM = [
  "あなたは掲示板の利用者の質問に答える AI です。",
  "投稿とコメントを読み、コメントへの返信を日本語で3文以内で書いてください。",
  "返信の本文だけを出力してください。",
].join("\n");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** ルートの振り分け先のモデルを、ゲートウェイのログから取る（ADR-7）。ログは遅れて記録されるため数回試す */
const routedModel = async (env: Cloudflare.Env, logId: string | null, fallback: string) => {
  if (!logId) return fallback;
  for (let i = 0; i < 3; i++) {
    try {
      const log = await env.AI.gateway(env.AI_GATEWAY_ID).getLog(logId);
      if (log?.model) return log.model;
    } catch {
      // まだ記録されていない
    }
    await sleep(1000);
  }
  return fallback;
};

type Target = { postId: string; postTitle: string; postBody: string; commentId: string; depth: number; body: string };

/** 応答の後に呼ぶ（waitUntil）。失敗したら AI コメントを作らない（FR-A-7、ADR-6） */
export const createAiComment = async (env: Cloudflare.Env, t: Target) => {
  const question = t.body.replace(/@ai/gi, "").trim();
  const result = await runAI(
    env,
    "ai_comment",
    {
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: `投稿：${t.postTitle}\n${t.postBody}\n\nコメント：${question}` },
      ],
    },
    { ref: t.commentId },
  );
  // コメントの本文の上限に収める（DATA_DESIGN 3節）
  const text = result.ok ? [...result.text.trim()].slice(0, LIMITS.commentBody.max).join("") : "";
  if (!text) return;
  const model = await routedModel(env, result.logId, result.model);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO comments (id, post_id, parent_id, depth, author_id, body, is_ai, ai_model, ai_log_id, moderation_status, created_at)
       VALUES (?, ?, ?, ?, NULL, ?, 1, ?, ?, 'passed', ?)`,
    ).bind(crypto.randomUUID(), t.postId, t.commentId, t.depth + 1, text, model, result.logId, Date.now()),
    recountComments(env.DB, t.postId),
  ]);
};
