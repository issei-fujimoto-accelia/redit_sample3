// runAI（ADR-5）。Node で動かす。AI バインディングは差し替える。
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runAI } from "../src/ai";
import { chatReply, makeFakeAi, rateLimited, textReply } from "./fake-ai";

const baseEnv = (ai: Ai, overrides: Record<string, string> = {}) =>
  ({
    AI: ai,
    STAGE: "deployed",
    APP_VERSION: "abc1234",
    AI_GATEWAY_ID: "board-dev",
    MODEL_MODERATION: "@cf/meta/llama-guard-3-8b",
    MODEL_TITLE: "@cf/meta/llama-3.2-3b-instruct",
    MODEL_SUMMARY: "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
    MODEL_AI_COMMENT: "dynamic/board-reply",
    ...overrides,
  }) as unknown as Cloudflare.Env;

const messages = [{ role: "user" as const, content: "こんにちは" }];

describe("runAI", () => {
  it("NFR-4, NFR-5: AI バインディングを、環境のゲートウェイを通して呼ぶ", async () => {
    const fake = makeFakeAi({ fallback: textReply("ok") });
    await runAI(baseEnv(fake.ai, { AI_GATEWAY_ID: "board-prod" }), "title", { messages }, { ref: "p1" });
    expect(fake.calls).toHaveLength(1);
    expect(fake.calls[0].options?.gateway?.id).toBe("board-prod");
    expect(fake.calls[0].inputs).toEqual({ messages });
  });

  it("NFR-8: 機能ごとのモデルを環境変数から選ぶ", async () => {
    const fake = makeFakeAi({ fallback: textReply("ok") });
    const env = baseEnv(fake.ai, { MODEL_TITLE: "@cf/meta/llama-3.1-8b-instruct" });
    const result = await runAI(env, "title", { messages }, { ref: "p1" });
    expect(fake.calls[0].model).toBe("@cf/meta/llama-3.1-8b-instruct");
    expect(result).toMatchObject({ ok: true, model: "@cf/meta/llama-3.1-8b-instruct" });
  });

  it("NFR-8: 4つの機能が、それぞれのモデルの環境変数を使う", async () => {
    const fake = makeFakeAi({ fallback: textReply("ok") });
    const env = baseEnv(fake.ai);
    for (const f of ["moderation", "title", "summary", "ai_comment"] as const) {
      if (f === "summary") await runAI(env, f, { messages }, { ref: "x", cacheKey: "summary:x:5" });
      else await runAI(env, f, { messages }, { ref: "x" });
    }
    expect(fake.calls.map((c) => c.model)).toEqual([
      "@cf/meta/llama-guard-3-8b",
      "@cf/meta/llama-3.2-3b-instruct",
      "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
      "dynamic/board-reply",
    ]);
  });

  it("NFR-10: 機能名、実行区分、対象の ID、版をメタデータに付ける（5件以内）", async () => {
    const fake = makeFakeAi({ fallback: textReply("ok") });
    await runAI(baseEnv(fake.ai, { STAGE: "local" }), "summary", { messages }, { ref: "p9", cacheKey: "summary:p9:5" });
    const metadata = fake.calls[0].options?.gateway?.metadata ?? {};
    expect(metadata).toEqual({ feature: "summary", stage: "local", ref: "p9", version: "abc1234" });
    expect(Object.keys(metadata).length).toBeLessThanOrEqual(5);
  });

  it("NFR-11: 要約は、渡したキャッシュのキーと TTL 1日でキャッシュする", async () => {
    const fake = makeFakeAi({ fallback: textReply("ok") });
    await runAI(baseEnv(fake.ai), "summary", { messages }, { ref: "p1", cacheKey: "summary:p1:7" });
    const gateway = fake.calls[0].options?.gateway;
    expect(gateway?.cacheKey).toBe("summary:p1:7");
    expect(gateway?.cacheTtl).toBe(86400);
    expect(gateway?.skipCache).toBeFalsy();
  });

  it("NFR-11: 要約はキャッシュのキーを必ず渡し、ほかの機能は渡せない（型で確かめる）", () => {
    // 呼ばずに型だけを確かめる。tsc が @ts-expect-error の行を検査する
    const typeOnly = (env: Cloudflare.Env) => {
      // @ts-expect-error 要約にはキャッシュのキーが要る
      runAI(env, "summary", { messages }, { ref: "p1" });
      // @ts-expect-error 要約以外はキャッシュのキーを渡せない
      runAI(env, "title", { messages }, { ref: "p1", cacheKey: "k" });
    };
    expect(typeof typeOnly).toBe("function");
  });

  it("NFR-11: AI コメントはキャッシュを使わない。モデレーションとタイトル提案は既定のキーと TTL を使う", async () => {
    const fake = makeFakeAi({ fallback: textReply("ok") });
    const env = baseEnv(fake.ai);
    await runAI(env, "ai_comment", { messages }, { ref: "c1" });
    await runAI(env, "moderation", { messages }, { ref: "c1" });
    await runAI(env, "title", { messages }, { ref: "c1" });
    expect(fake.calls[0].options?.gateway).toMatchObject({ skipCache: true });
    expect(fake.calls[1].options?.gateway).toMatchObject({ cacheTtl: 86400 });
    expect(fake.calls[1].options?.gateway?.cacheKey).toBeUndefined();
    expect(fake.calls[2].options?.gateway).toMatchObject({ cacheTtl: 3600 });
  });

  it("NFR-10: 呼び出しの直後のログ ID を結果と一緒に返す（ログと D1 の突き合わせ）", async () => {
    const fake = makeFakeAi({ fallback: textReply("ok") });
    const env = baseEnv(fake.ai);
    const a = await runAI(env, "title", { messages }, { ref: "1" });
    const b = await runAI(env, "title", { messages }, { ref: "2" });
    expect(a.logId).toBe("log-1");
    expect(b.logId).toBe("log-2");
  });

  it("NFR-4: ルート（dynamic/）で呼ぶときだけ、推論を止める指定を入力に足す", async () => {
    const fake = makeFakeAi({ fallback: textReply("ok") });
    const env = baseEnv(fake.ai, { MODEL_TITLE: "dynamic/board-reply" });
    await runAI(env, "ai_comment", { messages }, { ref: "1" });
    await runAI(env, "title", { messages }, { ref: "2" });
    await runAI(env, "summary", { messages }, { ref: "3", cacheKey: "summary:3:5" });
    const off = { messages, chat_template_kwargs: { enable_thinking: false } };
    expect(fake.calls.map((c) => c.inputs)).toEqual([off, off, { messages }]);
  });

  it("NFR-4: Workers AI の応答とルートの応答を、どちらも文字列にする", async () => {
    const fake = makeFakeAi({
      replies: { "@cf/meta/llama-3.2-3b-instruct": textReply("案1"), "dynamic/board-reply": chatReply("返信") },
    });
    const env = baseEnv(fake.ai);
    expect(await runAI(env, "title", { messages }, { ref: "1" })).toMatchObject({ ok: true, text: "案1" });
    expect(await runAI(env, "ai_comment", { messages }, { ref: "2" })).toMatchObject({ ok: true, text: "返信" });
  });

  it("NFR-12: 呼び出しの例外は、例外にせず { ok: false } で返す", async () => {
    const fake = makeFakeAi({ fallback: new Error("boom") });
    const result = await runAI(baseEnv(fake.ai), "title", { messages }, { ref: "1" });
    expect(result).toMatchObject({ ok: false, reason: "error", logId: null });
  });

  it("NFR-12: 429 は rate_limited として返す", async () => {
    const fake = makeFakeAi({ fallback: rateLimited() });
    const result = await runAI(baseEnv(fake.ai), "title", { messages }, { ref: "1" });
    expect(result).toMatchObject({ ok: false, reason: "rate_limited" });
  });

  it("NFR-12: 読めない形の応答は invalid_response として返す", async () => {
    const fake = makeFakeAi({ fallback: { unexpected: true } });
    const result = await runAI(baseEnv(fake.ai), "title", { messages }, { ref: "1" });
    expect(result).toMatchObject({ ok: false, reason: "invalid_response" });
  });
});

describe("AI の呼び出しの場所（ADR-5）", () => {
  it("NFR-5: AI バインディング（env.AI）を使うのは src/ai/ だけで、推論を呼ぶのは runAI だけである", () => {
    const src = join(import.meta.dirname, "../src");
    const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts"));
    const users = files.filter((f) => /\.AI\b/.test(readFileSync(join(src, f), "utf8")));
    const norm = (f: string) => f.split("\\").join("/");
    expect(users.map(norm).every((f) => f.startsWith("ai/"))).toBe(true);
    // 推論（run）を呼ぶのは runAI（ai/index.ts）だけ。ほかはログの読み書き（getLog、patchLog）だけ
    const runners = users.filter((f) => /\.run\(/.test(readFileSync(join(src, f), "utf8")));
    expect(runners.map(norm)).toEqual(["ai/index.ts"]);
  });
});
