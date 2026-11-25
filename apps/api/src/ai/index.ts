// AI の呼び出しを1か所にまとめる（ADR-5、ARCHITECTURE 7節）。env.AI.run はここだけで呼ぶ。
import type { AiFeature, AiMetadata } from "@board/shared";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
export type AiInput = { messages: ChatMessage[] };

export type AiResult =
  | { ok: true; text: string; model: string; logId: string | null }
  | { ok: false; reason: "error" | "rate_limited" | "invalid_response"; model: string; logId: string | null };

/** 要約だけがキャッシュのキー（summary:<投稿 ID>:<コメント数>）を渡す（ARCHITECTURE 7.1節、NFR-11） */
type CallOptions<F extends AiFeature> = F extends "summary"
  ? { ref: string; cacheKey: string }
  : { ref: string; cacheKey?: never };

const DAY = 86400;
const HOUR = 3600;

/** 機能ごとのモデルの環境変数とキャッシュの方針（ARCHITECTURE 7.1節） */
const FEATURES: Record<AiFeature, { modelVar: keyof Cloudflare.Env; cache: { ttl: number } | "skip" }> = {
  moderation: { modelVar: "MODEL_MODERATION", cache: { ttl: DAY } },
  title: { modelVar: "MODEL_TITLE", cache: { ttl: HOUR } },
  summary: { modelVar: "MODEL_SUMMARY", cache: { ttl: DAY } },
  ai_comment: { modelVar: "MODEL_AI_COMMENT", cache: "skip" },
};

/** モデルで違う応答の形を文字列にする。読めなければ null */
const toText = (output: unknown): string | null => {
  if (typeof output === "string") return output;
  if (output && typeof output === "object") {
    const o = output as { response?: unknown; choices?: { message?: { content?: unknown } }[] };
    if (typeof o.response === "string") return o.response;
    // 判定のモデルが構造化した応答（例：{ safe, categories }）を返すときは JSON の文字列にする
    if (o.response && typeof o.response === "object") return JSON.stringify(o.response);
    const content = o.choices?.[0]?.message?.content;
    if (typeof content === "string") return content;
  }
  return null;
};

const isRateLimited = (err: unknown) => {
  const e = err as { status?: unknown; message?: unknown };
  return e?.status === 429 || (typeof e?.message === "string" && e.message.includes("429"));
};

export const runAI = async <F extends AiFeature>(
  env: Cloudflare.Env,
  feature: F,
  input: AiInput,
  options: CallOptions<F>,
): Promise<AiResult> => {
  const { modelVar, cache } = FEATURES[feature];
  const model = String(env[modelVar]);
  // ルートの振り分け先の推論モデルは、推論を止めて本文だけを返させる（ARCHITECTURE 7.1節、7.3節）
  const extraInput = model.startsWith("dynamic/") ? { chat_template_kwargs: { enable_thinking: false } } : {};
  const gateway: GatewayOptions = {
    id: env.AI_GATEWAY_ID,
    // メタデータは5件まで。メールアドレスを入れない（ARCHITECTURE 7.2節、10節）
    metadata: {
      feature,
      stage: String(env.STAGE) === "local" ? "local" : "deployed",
      ref: options.ref,
      version: env.APP_VERSION,
    } satisfies AiMetadata,
    ...(cache === "skip"
      ? { skipCache: true }
      : { cacheTtl: cache.ttl, ...(options.cacheKey ? { cacheKey: options.cacheKey } : {}) }),
  };
  let output: unknown;
  try {
    // モデル名は環境変数で変わるため、型の上では任意のモデルとして呼ぶ
    output = await (env.AI as unknown as { run: (m: string, i: unknown, o: AiOptions) => Promise<unknown> }).run(
      model,
      { ...input, ...extraInput },
      { gateway },
    );
  } catch (err) {
    console.error("runAI failed", feature, err);
    // 失敗時に aiGatewayLogId が更新されるかは確かめていないため、前の呼び出しの ID を返さない
    return { ok: false, reason: isRateLimited(err) ? "rate_limited" : "error", model, logId: null };
  }
  // 並列に呼ばない前提で、直後に読む（ARCHITECTURE 12節の3）
  const logId = env.AI.aiGatewayLogId;
  const text = toText(output);
  if (text === null) return { ok: false, reason: "invalid_response", model, logId };
  return { ok: true, text, model, logId };
};
