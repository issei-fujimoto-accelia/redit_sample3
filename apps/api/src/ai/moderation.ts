// モデレーション（FR-M-1〜FR-M-8、ARCHITECTURE 4.1節）。判定は llama-guard の応答を読む。
import { runAI } from "./index";

export type Verdict =
  | { status: "passed"; logId: string | null }
  | { status: "rejected"; category: string | null; logId: string | null }
  /** 判定に失敗した（未判定のまま受け付ける。FR-M-8） */
  | { status: "failed"; logId: string | null };

/**
 * llama-guard の応答は「safe」か、「unsafe」と分類（例：S10。複数ならカンマ区切り）。
 * 構造化した応答（{ safe, categories }）も読む。ほかの形は読めないとして失敗にする。
 * 分類は先頭の1つだけを使う
 */
export const parseVerdict = (text: string): { safe: true } | { safe: false; category: string | null } | null => {
  if (text.trim().startsWith("{")) {
    try {
      const o = JSON.parse(text) as { safe?: unknown; categories?: unknown };
      if (o.safe === true) return { safe: true };
      if (o.safe === false) {
        const first = Array.isArray(o.categories) ? o.categories[0] : null;
        return { safe: false, category: typeof first === "string" ? first : null };
      }
    } catch {
      return null;
    }
    return null;
  }
  const [first, second] = text.trim().split(/\s*\n\s*/);
  if (first?.toLowerCase() === "safe") return { safe: true };
  if (first?.toLowerCase() === "unsafe") return { safe: false, category: second?.split(",")[0]?.trim() || null };
  return null;
};

export const moderate = async (env: Cloudflare.Env, text: string, ref: string): Promise<Verdict> => {
  const result = await runAI(env, "moderation", { messages: [{ role: "user", content: text }] }, { ref });
  if (!result.ok) return { status: "failed", logId: result.logId };
  const verdict = parseVerdict(result.text);
  if (!verdict) return { status: "failed", logId: result.logId };
  return verdict.safe
    ? { status: "passed", logId: result.logId }
    : { status: "rejected", category: verdict.category, logId: result.logId };
};

/** 方式（FR-M-2）。値が sync 以外なら非同期方式 */
export const isSync = (env: Cloudflare.Env) => String(env.MODERATION_MODE) === "sync";
