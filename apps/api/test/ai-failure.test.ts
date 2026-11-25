// Workers AI を呼べない状態でも、AI 以外の機能を使える（NFR-12、AC-13、ARCHITECTURE 8節）
import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { call, HANAKO, resetDb, TARO, withEnv } from "./api";
import { makeFakeAi, rateLimited } from "./fake-ai";

const down = (err: Error = new Error("AI unavailable")) => withEnv({ AI: makeFakeAi({ fallback: err }).ai });

let communityId = "";
beforeEach(async () => {
  await resetDb();
  communityId = ((await (await call("POST", "/api/communities", TARO, { name: "ねこ部" })).json()) as { id: string }).id;
});

describe("AI が使えないとき", () => {
  for (const [label, makeEnv] of [
    ["例外", () => down()],
    ["429", () => down(rateLimited())],
  ] as const) {
    for (const mode of ["sync", "async"] as const) {
      it(`NFR-12, AC-13: AI が${label}のとき（${mode}）も、投稿、コメント、投票ができる`, async () => {
        const e = withEnv({ MODERATION_MODE: mode }, makeEnv());
        const post = await call("POST", `/api/communities/${communityId}/posts`, HANAKO, { title: "題" }, e);
        expect(post.status).toBe(201);
        const postId = ((await post.json()) as { id: string; moderation: string }).id;
        const comment = await call("POST", `/api/posts/${postId}/comments`, HANAKO, { body: "@ai 教えて", parentId: null }, e);
        expect(comment.status).toBe(201);
        const vote = await call("POST", "/api/votes", TARO, { targetType: "post", targetId: postId, value: 1 }, e);
        expect(vote.status).toBe(200);
        // 判定できなかったものは未判定（FR-M-8）、AI コメントは作らない（FR-A-7）
        const rows = await env.DB.prepare("SELECT moderation_status AS s FROM posts WHERE id = ?").bind(postId).first<{ s: string }>();
        expect(rows?.s).toBe("pending");
        const ai = await env.DB.prepare("SELECT COUNT(*) AS n FROM comments WHERE is_ai = 1").first<{ n: number }>();
        expect(ai?.n).toBe(0);
      });
    }
  }

  it("NFR-12, FR-S-2: AI が使えないとき、要約は null で、投稿の表示はできる", async () => {
    const e = down();
    const postId = ((await (await call("POST", `/api/communities/${communityId}/posts`, HANAKO, { title: "題" })).json()) as { id: string }).id;
    for (let i = 0; i < 5; i++) await call("POST", `/api/posts/${postId}/comments`, HANAKO, { body: `c${i}`, parentId: null });
    expect((await call("GET", `/api/posts/${postId}`, TARO, undefined, e)).status).toBe(200);
    expect(await (await call("GET", `/api/posts/${postId}/summary`, TARO, undefined, e)).json()).toEqual({
      summary: null,
      commentCount: 5,
    });
  });

  it("NFR-12: AI が使えないとき、タイトル提案は null で、200 を返す", async () => {
    const res = await call("POST", "/api/title-suggestions", TARO, { body: "本文" }, down());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ title: null });
  });
});
