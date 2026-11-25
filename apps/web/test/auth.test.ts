import { describe, expect, it } from "vitest";
import { createApp } from "../src/worker";
import { AUD, baseEnv, makeApi, makeKeys } from "./helpers";

const setup = async () => {
  const keys = await makeKeys();
  const app = createApp(() => keys.jwks);
  return { ...keys, app, ...makeApi() };
};

describe("Access の JWT の検証（ADR-3、API_SPEC 1.1節）", () => {
  it("NFR-3: JWT がない要求は 403 になり、api に届かない", async () => {
    const { app, api, calls } = await setup();
    const res = await app.request("/api/me", {}, baseEnv(api));
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it("NFR-3: AUD が違う JWT は 403 になる", async () => {
    const { app, api, calls, sign } = await setup();
    const jwt = await sign({ email: "taro@example.com" }, "other-aud");
    const res = await app.request("/api/me", { headers: { "Cf-Access-Jwt-Assertion": jwt } }, baseEnv(api));
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it("NFR-3: 別の鍵で署名した JWT は 403 になる", async () => {
    const { app, api, calls } = await setup();
    const other = await makeKeys();
    const jwt = await other.sign({ email: "taro@example.com" });
    const res = await app.request("/api/me", { headers: { "Cf-Access-Jwt-Assertion": jwt } }, baseEnv(api));
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it("NFR-3: 発行元（iss）が違う JWT は 403 になる", async () => {
    const { app, api, calls, sign } = await setup();
    const jwt = await sign({ email: "taro@example.com" }, AUD, "https://other.cloudflareaccess.com");
    const res = await app.request("/api/me", { headers: { "Cf-Access-Jwt-Assertion": jwt } }, baseEnv(api));
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it("NFR-3: 期限切れの JWT は 403 になる", async () => {
    const { app, api, calls, sign } = await setup();
    const jwt = await sign({ email: "taro@example.com" }, AUD, undefined, Math.floor(Date.now() / 1000) - 60);
    const res = await app.request("/api/me", { headers: { "Cf-Access-Jwt-Assertion": jwt } }, baseEnv(api));
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it("NFR-3: email のない JWT は 403 になる", async () => {
    const { app, api, calls, sign } = await setup();
    const jwt = await sign({ sub: "service-token" });
    const res = await app.request("/api/me", { headers: { "Cf-Access-Jwt-Assertion": jwt } }, baseEnv(api));
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it("NFR-3: 正しい JWT のメールアドレスを X-Board-User で api に渡す", async () => {
    const { app, api, calls, sign } = await setup();
    const jwt = await sign({ email: "taro@example.com" });
    const res = await app.request("/api/me", { headers: { "Cf-Access-Jwt-Assertion": jwt } }, baseEnv(api));
    expect(res.status).toBe(200);
    expect(calls[0].headers.get("X-Board-User")).toBe("taro@example.com");
  });

  it("NFR-3: SPA から来た X-Board-User は捨てる", async () => {
    const { app, api, calls, sign } = await setup();
    const jwt = await sign({ email: "taro@example.com" });
    const headers = { "Cf-Access-Jwt-Assertion": jwt, "X-Board-User": "evil@example.com" };
    await app.request("/api/me", { headers }, baseEnv(api));
    expect(calls[0].headers.get("X-Board-User")).toBe("taro@example.com");
  });

  it("NFR-3: STAGE=local のときは、JWT の代わりに DEV_USER_EMAIL を使う", async () => {
    const { app, api, calls } = await setup();
    const env = baseEnv(api, { STAGE: "local", DEV_USER_EMAIL: "dev@example.com" });
    const res = await app.request("/api/me", { headers: { "X-Board-User": "evil@example.com" } }, env);
    expect(res.status).toBe(200);
    expect(calls[0].headers.get("X-Board-User")).toBe("dev@example.com");
  });

  it("NFR-3: STAGE=local でも DEV_USER_EMAIL がなければ 403 になる", async () => {
    const { app, api, calls } = await setup();
    const res = await app.request("/api/me", {}, baseEnv(api, { STAGE: "local" }));
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it("NFR-3: STAGE=deployed のときは DEV_USER_EMAIL を使わない", async () => {
    const { app, api, calls } = await setup();
    const env = baseEnv(api, { DEV_USER_EMAIL: "dev@example.com" });
    const res = await app.request("/api/me", {}, env);
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it("NFR-3: 検証の設定（ACCESS_AUD）がないときは 403 になる", async () => {
    const { app, api, calls, sign } = await setup();
    const jwt = await sign({ email: "taro@example.com" }, AUD);
    const env = baseEnv(api, { ACCESS_AUD: "" });
    const res = await app.request("/api/me", { headers: { "Cf-Access-Jwt-Assertion": jwt } }, env);
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });
});
