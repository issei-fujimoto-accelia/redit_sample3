import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import app from "../src/index";
import { parseVerdict } from "../src/ai/moderation";
import { call, HANAKO, resetDb, TARO, withEnv } from "./api";
import { makeFakeAi, textReply } from "./fake-ai";

const GUARD = "@cf/meta/llama-guard-3-8b";

/** 本文に「NG」を含む入力を不適切（S10）と判定する差し替え */
const judge = (reply?: unknown) =>
  makeFakeAi({
    replies: {
      [GUARD]:
        reply ??
        ((inputs: unknown) => {
          const text = JSON.stringify(inputs);
          return textReply(text.includes("NG") ? "unsafe\nS10" : "safe");
        }),
    },
  });

const modeEnv = (mode: "sync" | "async", fake = judge()) => ({ env: withEnv({ AI: fake.ai, MODERATION_MODE: mode }), fake });

let communityId = "";
let postId = "";
beforeEach(async () => {
  await resetDb();
  communityId = ((await (await call("POST", "/api/communities", TARO, { name: "ねこ部" })).json()) as { id: string }).id;
  postId = ((await (await call("POST", `/api/communities/${communityId}/posts`, TARO, { title: "箱" })).json()) as { id: string }).id;
});

const createPost = (testEnv: Cloudflare.Env, title: string, body = "") =>
  call("POST", `/api/communities/${communityId}/posts`, HANAKO, { title, body }, testEnv);
const createComment = (testEnv: Cloudflare.Env, body: string) =>
  call("POST", `/api/posts/${postId}/comments`, HANAKO, { body, parentId: null }, testEnv);
const status = async (table: "posts" | "comments", id: string) =>
  (await env.DB.prepare(`SELECT moderation_status AS s, moderation_log_id AS l FROM ${table} WHERE id = ?`).bind(id).first<{ s: string; l: string | null }>());

describe("判定の対象", () => {
  it("FR-M-1: 投稿の作成時に、タイトルと本文をモデレーションで判定する", async () => {
    const { env: e, fake } = modeEnv("sync");
    await createPost(e, "題名です", "本文です");
    const guard = fake.calls.filter((c) => c.model === GUARD);
    expect(guard).toHaveLength(1);
    const text = JSON.stringify(guard[0].inputs);
    expect(text).toContain("題名です");
    expect(text).toContain("本文です");
    expect(guard[0].options?.gateway?.metadata).toMatchObject({ feature: "moderation" });
  });

  it("FR-M-1: コメントの作成時に、本文をモデレーションで判定する", async () => {
    const { env: e, fake } = modeEnv("sync");
    await createComment(e, "コメントの本文");
    const guard = fake.calls.filter((c) => c.model === GUARD);
    expect(guard).toHaveLength(1);
    expect(JSON.stringify(guard[0].inputs)).toContain("コメントの本文");
  });
});

describe("同期方式", () => {
  it("FR-M-2, FR-M-3: 同期方式では、判定が済んでから判定済みとして保存する", async () => {
    const { env: e } = modeEnv("sync");
    const res = await createPost(e, "よい話");
    expect(res.status).toBe(201);
    const post = (await res.json()) as { id: string; moderation: string };
    expect(post.moderation).toBe("passed");
    expect(await status("posts", post.id)).toMatchObject({ s: "passed", l: expect.any(String) });
  });

  it("FR-M-4, FR-M-5, AC-11: 不適切と判定した投稿は保存せず、422 で分類を返す", async () => {
    const { env: e } = modeEnv("sync");
    const res = await createPost(e, "NG な話");
    expect(res.status).toBe(422);
    expect(await res.json()).toMatchObject({
      error: { code: "moderation_rejected", details: [{ category: "S10" }] },
    });
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM posts WHERE title = 'NG な話'").first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it("FR-M-4, FR-M-5: 不適切と判定したコメントは保存せず、422 で分類を返す", async () => {
    const { env: e } = modeEnv("sync");
    const res = await createComment(e, "NG");
    expect(res.status).toBe(422);
    expect(await res.json()).toMatchObject({ error: { code: "moderation_rejected", details: [{ category: "S10" }] } });
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM comments").first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it("FR-M-8: 判定に失敗したときは受け付け、未判定にする", async () => {
    const { env: e } = modeEnv("sync", judge(new Error("boom")));
    const res = await createPost(e, "題");
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ moderation: "pending" });
  });

  it("FR-M-8: 読めない判定の応答は失敗として扱い、未判定にする", async () => {
    const { env: e } = modeEnv("sync", judge(textReply("maybe")));
    const res = await createComment(e, "x");
    expect(res.status).toBe(201);
    expect(((await res.json()) as { comment: { moderation: string } }).comment.moderation).toBe("pending");
  });
});

describe("非同期方式", () => {
  it("FR-M-6: 非同期方式では、未判定で保存して公開し、その後に判定する", async () => {
    const { env: e } = modeEnv("async");
    const res = await createPost(e, "よい話");
    expect(res.status).toBe(201);
    const post = (await res.json()) as { id: string; moderation: string };
    expect(post.moderation).toBe("pending"); // 応答の時点では未判定
    expect((await status("posts", post.id))?.s).toBe("passed"); // 応答の後に判定済みになる
  });

  it("FR-M-7, AC-12: 非同期方式で不適切と判定した投稿は、一度公開された後に非表示になる", async () => {
    const { env: e } = modeEnv("async");
    // 応答の後の判定（waitUntil）を待たずに、公開されていることを確かめる
    const ctx = createExecutionContext();
    const res = await app.request(
      `/api/communities/${communityId}/posts`,
      {
        method: "POST",
        headers: { "X-Board-User": HANAKO, "Content-Type": "application/json" },
        body: JSON.stringify({ title: "NG な話" }),
      },
      e,
      ctx,
    );
    expect(res.status).toBe(201);
    const post = (await res.json()) as { id: string; moderation: string };
    expect(post.moderation).toBe("pending");
    // 判定が終わると非表示になる
    await waitOnExecutionContext(ctx);
    expect((await status("posts", post.id))?.s).toBe("hidden");
    expect((await call("GET", `/api/posts/${post.id}`)).status).toBe(404);
  });

  it("FR-M-7: 非同期方式で不適切と判定したコメントは非表示になり、コメント数から除く", async () => {
    const { env: e } = modeEnv("async");
    await createComment(e, "よい");
    const res = await createComment(e, "NG");
    const { comment } = (await res.json()) as { comment: { id: string } };
    expect((await status("comments", comment.id))?.s).toBe("hidden");
    const detail = (await (await call("GET", `/api/posts/${postId}`)).json()) as { post: { commentCount: number }; comments: unknown[] };
    expect(detail.post.commentCount).toBe(1);
    expect(detail.comments).toHaveLength(1);
  });

  it("FR-M-8: 非同期方式で判定に失敗したときは、未判定のまま残す", async () => {
    const { env: e } = modeEnv("async", judge(new Error("boom")));
    const post = (await (await createPost(e, "題")).json()) as { id: string };
    expect((await status("posts", post.id))?.s).toBe("pending");
  });
});

describe("判定の応答の読み方", () => {
  it("FR-M-4: 「safe」、「unsafe」と分類、構造化した応答を読み、ほかは読めないとする", () => {
    expect(parseVerdict("safe")).toEqual({ safe: true });
    expect(parseVerdict(" unsafe\nS1,S10 ")).toEqual({ safe: false, category: "S1" });
    expect(parseVerdict("unsafe")).toEqual({ safe: false, category: null });
    expect(parseVerdict('{"safe":false,"categories":["S2"]}')).toEqual({ safe: false, category: "S2" });
    expect(parseVerdict('{"safe":true,"categories":[]}')).toEqual({ safe: true });
    expect(parseVerdict("maybe")).toBeNull();
  });

  it("FR-M-5: 分類のない「unsafe」は、details なしの 422 にする", async () => {
    const { env: e } = modeEnv("sync", judge(textReply("unsafe")));
    const res = await createPost(e, "題");
    expect(res.status).toBe(422);
    const body = (await res.json()) as { error: { code: string; details?: unknown } };
    expect(body.error.code).toBe("moderation_rejected");
    expect(body.error.details).toBeUndefined();
  });
});
