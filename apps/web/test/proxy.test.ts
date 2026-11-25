import { describe, expect, it } from "vitest";
import { createApp } from "../src/worker";
import { baseEnv, makeApi } from "./helpers";

const local = (api: Fetcher) => baseEnv(api, { STAGE: "local", DEV_USER_EMAIL: "dev@example.com" });

describe("/api/* の転送（ADR-1）", () => {
  it("NFR-1: /api/* の要求を、パス、クエリ、メソッド、本文を保って api の Worker に渡す", async () => {
    const { api, calls } = makeApi();
    const app = createApp();
    const res = await app.request(
      "/api/communities/c1/posts?page=2",
      { method: "POST", body: JSON.stringify({ title: "t" }), headers: { "Content-Type": "application/json" } },
      local(api),
    );
    expect(res.status).toBe(200);
    const url = new URL(calls[0].url);
    expect(url.pathname).toBe("/api/communities/c1/posts");
    expect(url.search).toBe("?page=2");
    expect(calls[0].method).toBe("POST");
    expect(await calls[0].json()).toEqual({ title: "t" });
  });

  it("NFR-1: api の Worker の応答を、状態とヘッダーを保って返す", async () => {
    const api = {
      fetch: async () => Response.json({ error: { code: "not_found" } }, { status: 404, headers: { "X-Test": "1" } }),
    } as unknown as Fetcher;
    const res = await createApp().request("/api/posts/none", {}, local(api));
    expect(res.status).toBe(404);
    expect(res.headers.get("X-Test")).toBe("1");
    expect(await res.json()).toEqual({ error: { code: "not_found" } });
  });
});
