import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../src/index";
import { call, HANAKO, resetDb, TARO, withEnv } from "./api";
import { chatReply, makeFakeAi, textReply } from "./fake-ai";

const ROUTE = "dynamic/board-reply";
const GUARD = "@cf/meta/llama-guard-3-8b";

let postId = "";
beforeEach(async () => {
  await resetDb();
  const c = (await (await call("POST", "/api/communities", TARO, { name: "ねこ部" })).json()) as { id: string };
  const p = await call("POST", `/api/communities/${c.id}/posts`, TARO, { title: "和え物", body: "何日もつ？" });
  postId = ((await p.json()) as { id: string }).id;
});

const fakeAi = (reply: unknown = chatReply("冷蔵で1〜2日が目安です。")) =>
  makeFakeAi({ replies: { [GUARD]: textReply("safe"), [ROUTE]: reply }, logModel: () => "@cf/meta/llama-3.1-8b-instruct-fp8-fast" });

const comment = async (body: string, fake = fakeAi(), parentId: string | null = null) => {
  const res = await call("POST", `/api/posts/${postId}/comments`, HANAKO, { body, parentId }, withEnv({ AI: fake.ai }));
  return { res, json: (await res.json()) as { comment: { id: string; depth: number }; aiRequested: boolean } };
};
const aiRows = () =>
  env.DB.prepare("SELECT parent_id, depth, author_id, body, is_ai, ai_model, ai_log_id, moderation_status FROM comments WHERE is_ai = 1").all();

describe("AI コメント", () => {
  it("FR-A-1, FR-A-9: 「@ai」を含むコメントを保存すると、そのコメントへの返信として AI コメントを作成し、aiRequested を返す", async () => {
    const { res, json } = await comment("和え物は何日もちますか？ @ai");
    expect(res.status).toBe(201);
    expect(json.aiRequested).toBe(true);
    const { results } = await aiRows();
    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({
      parent_id: json.comment.id,
      depth: json.comment.depth + 1,
      author_id: null,
      body: "冷蔵で1〜2日が目安です。",
      is_ai: 1,
      moderation_status: "passed",
    });
  });

  it("FR-A-1: 「@ai」を含まないコメントでは AI コメントを作らず、aiRequested は false", async () => {
    const fake = fakeAi();
    const { json } = await comment("メールは ai@example.com、サイトは x@ai.com です", fake);
    expect(json.aiRequested).toBe(false);
    expect(fake.calls.filter((c) => c.model === ROUTE)).toHaveLength(0);
    expect((await aiRows()).results).toHaveLength(0);
  });

  it("FR-A-1: 文末の「@ai.」や、行頭の「@AI」も検出する", async () => {
    const { mentionsAi } = await import("../src/ai/comment");
    expect(mentionsAi("教えて @ai.")).toBe(true);
    expect(mentionsAi("@AI どう？")).toBe(true);
    expect(mentionsAi("x@ai.com")).toBe(false);
  });

  it("FR-A-1, FR-M-7: 非同期方式では、判定の後に AI コメントを作る。不適切と判定したコメントには作らない", async () => {
    const order: string[] = [];
    const fake = makeFakeAi({
      replies: {
        [GUARD]: (inputs: unknown) => {
          order.push("moderation");
          return textReply(JSON.stringify(inputs).includes("NG") ? "unsafe\nS10" : "safe");
        },
        [ROUTE]: () => {
          order.push("ai_comment");
          return chatReply("返信");
        },
      },
    });
    const e = withEnv({ AI: fake.ai, MODERATION_MODE: "async" });
    await call("POST", `/api/posts/${postId}/comments`, HANAKO, { body: "@ai 教えて", parentId: null }, e);
    await call("POST", `/api/posts/${postId}/comments`, HANAKO, { body: "@ai NG", parentId: null }, e);
    expect(order).toEqual(["moderation", "ai_comment", "moderation"]);
    expect((await aiRows()).results).toHaveLength(1);
  });

  it("FR-A-3: AI コメントは、元のコメントの保存と応答の後に作成する", async () => {
    const fake = fakeAi();
    const ctx = createExecutionContext();
    const res = await app.request(
      `/api/posts/${postId}/comments`,
      {
        method: "POST",
        headers: { "X-Board-User": HANAKO, "Content-Type": "application/json" },
        body: JSON.stringify({ body: "@ai 教えて", parentId: null }),
      },
      withEnv({ AI: fake.ai }),
      ctx,
    );
    expect(res.status).toBe(201);
    await waitOnExecutionContext(ctx);
    const { results } = await env.DB.prepare("SELECT is_ai, created_at FROM comments ORDER BY created_at, is_ai").all<{
      is_ai: number;
      created_at: number;
    }>();
    expect(results.map((r) => r.is_ai)).toEqual([0, 1]);
    expect(results[1].created_at).toBeGreaterThanOrEqual(results[0].created_at);
  });

  it("FR-A-4: AI コメントはルートを通して、キャッシュを使わずに生成する", async () => {
    const fake = fakeAi();
    await comment("@ai どう思う？", fake);
    const calls = fake.calls.filter((c) => c.model === ROUTE);
    expect(calls).toHaveLength(1);
    expect(calls[0].options?.gateway).toMatchObject({ skipCache: true, metadata: { feature: "ai_comment" } });
    expect(JSON.stringify(calls[0].inputs)).toContain("どう思う？");
  });

  it("FR-A-5: AI コメントを生成したモデル（ルートの振り分け先）とログ ID を記録し、表示する", async () => {
    await comment("@ai 教えて");
    const { results } = await aiRows();
    expect(results[0]).toMatchObject({ ai_model: "@cf/meta/llama-3.1-8b-instruct-fp8-fast", ai_log_id: expect.stringMatching(/^log-/) });
    const detail = (await (await call("GET", `/api/posts/${postId}`)).json()) as {
      comments: { replies: { isAi: boolean; aiModel: string; author: unknown }[] }[];
    };
    expect(detail.comments[0].replies[0]).toMatchObject({
      isAi: true,
      aiModel: "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
      author: null,
    });
  });

  it("FR-A-7: 生成に失敗したとき、または本文が空のときは AI コメントを作らない", async () => {
    for (const reply of [new Error("boom"), chatReply("   ")]) {
      await comment("@ai 教えて", fakeAi(reply));
    }
    expect((await aiRows()).results).toHaveLength(0);
    // 元のコメントは保存されている
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM comments WHERE is_ai = 0").first<{ n: number }>();
    expect(n?.n).toBe(2);
  });

  it("FR-A-1: AI の返信は、コメントの本文の上限（2,000字）に収める", async () => {
    await comment("@ai 長く", fakeAi(chatReply("あ".repeat(2500))));
    const row = (await aiRows()).results[0] as { body: string };
    expect([...row.body].length).toBe(2000);
  });

  it("FR-A-7: 同期方式で不適切と判定されたコメントには、AI コメントを作らない", async () => {
    const fake = makeFakeAi({ replies: { [GUARD]: textReply("unsafe\nS10"), [ROUTE]: chatReply("返信") } });
    const res = await call("POST", `/api/posts/${postId}/comments`, HANAKO, { body: "@ai NG", parentId: null }, withEnv({ AI: fake.ai }));
    expect(res.status).toBe(422);
    expect(fake.calls.filter((c) => c.model === ROUTE)).toHaveLength(0);
  });
});
