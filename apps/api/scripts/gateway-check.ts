// ゲートウェイの前提を確かめる、ローカル専用の Worker（Issue 014、ARCHITECTURE 12節）。デプロイしない。
// 使い方（apps/api で）：npx wrangler dev scripts/gateway-check.ts --env dev
//   curl 'http://localhost:8787/?feature=ai_comment'
//   切り分け：ルートを通さずにモデルを直接呼ぶ
//   curl 'http://localhost:8787/?feature=ai_comment&model=@cf/openai/gpt-oss-20b'
// 本物の Workers AI を呼ぶため、課金される。
import { AI_FEATURES, type AiFeature } from "@board/shared";
import { runAI } from "../src/ai";

const PROMPTS: Record<AiFeature, string> = {
  moderation: "週末に家でパンを焼きました。",
  title: "日曜にまとめて作り置きをしていますが、何日まで食べてよいか迷います。",
  summary: "要約の確認です。冷蔵は3日まで、冷凍は1か月という意見が多いです。",
  ai_comment: "和え物は何日もちますか？",
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default {
  async fetch(req: Request, env: Cloudflare.Env): Promise<Response> {
    const url = new URL(req.url);
    const feature = (url.searchParams.get("feature") ?? "title") as AiFeature;
    if (!AI_FEATURES.includes(feature)) return new Response("unknown feature", { status: 400 });
    const messages = [{ role: "user" as const, content: PROMPTS[feature] }];
    const ref = `check-${Date.now()}`;
    // model を指定したときは、その機能のモデルの環境変数を差し替えて呼ぶ（切り分け用）
    const model = url.searchParams.get("model");
    if (model) {
      const modelVar = { moderation: "MODEL_MODERATION", title: "MODEL_TITLE", summary: "MODEL_SUMMARY", ai_comment: "MODEL_AI_COMMENT" }[feature];
      // バインディングを確実に引き継ぐため、元の env を prototype にする
      const derived = Object.create(env);
      Object.defineProperty(derived, modelVar, { value: model, enumerable: true });
      env = derived as Cloudflare.Env;
    }
    const result =
      feature === "summary"
        ? await runAI(env, feature, { messages }, { ref, cacheKey: `summary:${ref}:0` })
        : await runAI(env, feature, { messages }, { ref });
    // 失敗したときは、原因を見るために同じ呼び出しをもう一度だけ直接行い、例外の内容を返す（確認用。課金される）
    let error: unknown = null;
    if (!result.ok) {
      try {
        await (env.AI as unknown as { run: (m: string, i: unknown, o: unknown) => Promise<unknown> }).run(
          result.model,
          { messages },
          { gateway: { id: env.AI_GATEWAY_ID, skipCache: true } },
        );
      } catch (err) {
        const e = err as { name?: string; message?: string; status?: number; cause?: unknown };
        error = { name: e?.name, message: e?.message, status: e?.status, cause: String(e?.cause ?? "") };
      }
    }
    // ログは少し遅れて記録されるため、待ってから読む
    let log: unknown = null;
    if (result.logId) {
      await sleep(Number(url.searchParams.get("wait") ?? 3000));
      try {
        log = await env.AI.gateway(env.AI_GATEWAY_ID).getLog(result.logId);
      } catch (err) {
        log = { error: String(err) };
      }
    }
    return Response.json({ gateway: env.AI_GATEWAY_ID, feature, result, error, log }, { status: 200 });
  },
};
