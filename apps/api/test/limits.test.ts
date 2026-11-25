// 文字数の上限と入力の誤り（NFR-14、DATA_DESIGN 3節、API_SPEC 1.2節）
import { beforeEach, describe, expect, it } from "vitest";
import app from "../src/index";
import { env } from "cloudflare:workers";
import { call, resetDb, TARO } from "./api";

const create = async (name: string, user = TARO, description = "") => {
  const res = await call("POST", "/api/communities", user, { name, description });
  return { res, body: (await res.json()) as { name: string; error?: { code: string; message: string } } };
};

beforeEach(resetDb);

describe("コミュニティの名前と説明", () => {
  it("NFR-14: 名前の前後の空白を除いて保存し、空や31字以上は 400 validation_error になる", async () => {
    expect((await create("  ねこ部  ")).body.name).toBe("ねこ部");
    for (const name of ["   ", "あ".repeat(31)]) {
      const { res, body } = await create(name);
      expect(res.status).toBe(400);
      expect(body.error?.code).toBe("validation_error");
    }
    expect((await create("い".repeat(30))).res.status).toBe(201);
  });

  it("NFR-14: 説明が201字以上は 400 validation_error になる", async () => {
    expect((await create("a", TARO, "あ".repeat(201))).res.status).toBe(400);
    expect((await create("b", TARO, "あ".repeat(200))).res.status).toBe(201);
  });
  it("NFR-14: 文字数は Unicode の文字で数える（絵文字は1字）", async () => {
    expect((await create("🐈".repeat(30))).res.status).toBe(201);
    expect((await create("🐕".repeat(31))).res.status).toBe(400);
  });
});

describe("投稿のタイトルと本文", () => {
  const post = async (title: string, body = "") => {
    const c = (await create("ねこ部")).body as unknown as { id: string };
    return call("POST", `/api/communities/${c.id}/posts`, TARO, { title, body });
  };

  it("NFR-14: タイトルは1字から300字まで（前後の空白を除く）", async () => {
    expect((await post("  ")).status).toBe(400);
    await resetDb();
    expect((await post("あ".repeat(301))).status).toBe(400);
    await resetDb();
    expect((await post("あ".repeat(300))).status).toBe(201);
  });

  it("NFR-14: 投稿の本文は5,000字まで", async () => {
    expect((await post("t", "あ".repeat(5001))).status).toBe(400);
    await resetDb();
    expect((await post("t", "あ".repeat(5000))).status).toBe(201);
  });
});

describe("コメントの本文", () => {
  it("NFR-14: コメントの本文は1字から2,000字まで（前後の空白を除く）", async () => {
    const c = (await create("ねこ部")).body as unknown as { id: string };
    const p = (await (await call("POST", `/api/communities/${c.id}/posts`, TARO, { title: "t" })).json()) as { id: string };
    const post = (body: string) => call("POST", `/api/posts/${p.id}/comments`, TARO, { body, parentId: null });
    expect((await post("  ")).status).toBe(400);
    expect((await post("あ".repeat(2001))).status).toBe(400);
    expect((await post("あ".repeat(2000))).status).toBe(201);
  });
});

describe("入力の誤り", () => {
  it("NFR-14: 読めない JSON は 400 validation_error になる", async () => {
    const res = await app.request(
      "/api/communities",
      { method: "POST", headers: { "X-Board-User": TARO, "Content-Type": "application/json" }, body: "{" },
      env,
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: { code: "validation_error" } });
  });

  it("NFR-14: 項目の型の誤りは、日本語の文の 400 validation_error になる", async () => {
    const res = await call("POST", "/api/communities", TARO, { name: 1 });
    const body = (await res.json()) as { error: { code: string; message: string; details: { field: string }[] } };
    expect(res.status).toBe(400);
    expect(body.error).toMatchObject({ code: "validation_error", message: "入力が正しくありません" });
    expect(body.error.details).toEqual([{ field: "name" }]);
  });
});
