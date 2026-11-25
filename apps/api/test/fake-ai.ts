// AI バインディングの差し替え（TEST_STRATEGY 3節）。自動テストでは本物の Workers AI を呼ばない。

export type AiCall = { model: string; inputs: unknown; options: AiOptions | undefined };
export type FakeReply = unknown | Error | ((inputs: unknown) => unknown);

export type FakeAiOptions = {
  /** モデルごとの応答。Error なら例外を投げる。関数なら入力から応答を作る */
  replies?: Record<string, FakeReply>;
  /** 該当するモデルがないときの応答 */
  fallback?: FakeReply;
  /** getLog が返すモデル（ルートの振り分け先。ADR-7）。ログ ID ごとに決める */
  logModel?: (logId: string) => string;
};

export const makeFakeAi = (opts: FakeAiOptions = {}) => {
  const calls: AiCall[] = [];
  const patches: { gatewayId: string; logId: string; data: unknown }[] = [];
  let seq = 0;
  let patchError: Error | null = null;
  const ai = {
    aiGatewayLogId: null as string | null,
    async run(model: string, inputs: unknown, options?: AiOptions) {
      calls.push({ model, inputs, options });
      ai.aiGatewayLogId = `log-${++seq}`;
      const reply = model in (opts.replies ?? {}) ? opts.replies![model] : opts.fallback;
      if (reply instanceof Error) throw reply;
      return typeof reply === "function" ? (reply as (i: unknown) => unknown)(inputs) : reply;
    },
    gateway(gatewayId: string) {
      return {
        async getLog(logId: string) {
          return { id: logId, model: opts.logModel?.(logId) ?? "unknown" };
        },
        async patchLog(logId: string, data: unknown) {
          if (patchError) throw patchError;
          patches.push({ gatewayId, logId, data });
        },
      };
    },
  };
  return {
    ai: ai as unknown as Ai,
    calls,
    patches,
    /** patchLog を失敗させる */
    failPatch: (err = new Error("patch failed")) => {
      patchError = err;
    },
  };
};

/** Workers AI のテキスト生成の応答の形 */
export const textReply = (response: string) => ({ response });
/** ルート（OpenAI chat completions 形式）の応答の形 */
export const chatReply = (content: string) => ({ choices: [{ message: { role: "assistant", content } }] });
/** 429（ゲートウェイのレート制限） */
export const rateLimited = () => Object.assign(new Error("429 Too Many Requests"), { status: 429 });
