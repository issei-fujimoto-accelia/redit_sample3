import { beforeEach, describe, expect, it } from "vitest";
import { call, resetDb, TARO, withEnv } from "./api";
import { makeFakeAi, textReply } from "./fake-ai";

let postId = "";
beforeEach(async () => {
  await resetDb();
  const c = (await (await call("POST", "/api/communities", TARO, { name: "ねこ部" })).json()) as { id: string };
  const p = await call("POST", `/api/communities/${c.id}/posts`, TARO, { title: "作り置き", body: "何日もつ？" });
  postId = ((await p.json()) as { id: string }).id;
});

const addComments = async (n: number) => {
  for (let i = 0; i < n; i++) await call("POST", `/api/posts/${postId}/comments`, TARO, { body: `意見${i}`, parentId: null });
};
const summary = (fake: ReturnType<typeof makeFakeAi>) =>
  call("GET", `/api/posts/${postId}/summary`, TARO, undefined, withEnv({ AI: fake.ai }));

describe("要約", () => {
  it("FR-S-1: コメントが5件以上の投稿は、投稿とコメントから要約を作って返す", async () => {
    await addComments(5);
    const fake = makeFakeAi({ fallback: textReply("冷蔵は3日という意見が多い。") });
    const res = await summary(fake);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ summary: "冷蔵は3日という意見が多い。", commentCount: 5 });
    const input = JSON.stringify(fake.calls[0].inputs);
    for (const text of ["作り置き", "何日もつ？", "意見0", "意見4"]) expect(input).toContain(text);
    expect(fake.calls[0].options?.gateway?.metadata).toMatchObject({ feature: "summary", ref: postId });
  });

  it("FR-S-1: コメントが5件未満なら AI を呼ばず、要約を null にする", async () => {
    await addComments(4);
    const fake = makeFakeAi({ fallback: textReply("x") });
    expect(await (await summary(fake)).json()).toEqual({ summary: null, commentCount: 4 });
    expect(fake.calls).toHaveLength(0);
  });

  it("NFR-11: キャッシュのキーは投稿の ID とコメント数で決まり、コメントが増えると変わる", async () => {
    await addComments(5);
    const fake = makeFakeAi({ fallback: textReply("要約") });
    await summary(fake);
    await summary(fake);
    await addComments(1);
    await summary(fake);
    expect(fake.calls.map((c) => c.options?.gateway?.cacheKey)).toEqual([
      `summary:${postId}:5`,
      `summary:${postId}:5`,
      `summary:${postId}:6`,
    ]);
  });

  it("FR-S-2: 要約の作成に失敗したときは、要約を null にする", async () => {
    await addComments(5);
    for (const fake of [makeFakeAi({ fallback: new Error("boom") }), makeFakeAi({ fallback: textReply("   ") })]) {
      const res = await summary(fake);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ summary: null, commentCount: 5 });
    }
  });

  it("FR-S-1: 表示されない投稿の要約は 404 になる", async () => {
    await call("DELETE", `/api/posts/${postId}`, TARO);
    expect((await summary(makeFakeAi({ fallback: textReply("x") }))).status).toBe(404);
  });
});
