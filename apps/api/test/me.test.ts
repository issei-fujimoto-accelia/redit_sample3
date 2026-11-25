import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import app from "../src/index";

const get = (path: string, headers: Record<string, string> = {}) =>
  app.request(path, { headers }, env);

describe("利用者の受け取り（API_SPEC 1.1節）", () => {
  it("NFR-3: X-Board-User がない要求は 401 unauthenticated になる", async () => {
    const res = await get("/api/me");
    expect(res.status).toBe(401);
    expect(await res.json()).toMatchObject({ error: { code: "unauthenticated" } });
  });

  it("NFR-3: GET /api/me は、X-Board-User の利用者の表示名を返す", async () => {
    const res = await get("/api/me", { "X-Board-User": "taro@example.com" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ name: "taro" });
  });
});
