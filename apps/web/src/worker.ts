// web の Worker（ARCHITECTURE 2節）。SPA の配信は静的アセットが受け持ち、Worker は /api/* だけを受ける
// （wrangler.jsonc の run_worker_first）。Access の JWT を検証し、利用者を api の Worker に渡す（ADR-1、ADR-3）。
import { Hono } from "hono";
import { createRemoteJWKSet, type JWTVerifyGetKey, jwtVerify } from "jose";

type Env = {
  STAGE: string;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUD: string;
  DEV_USER_EMAIL?: string;
  API: Fetcher;
};

const USER_HEADER = "X-Board-User";

const teamOrigin = (domain: string) => (domain.startsWith("https://") ? domain : `https://${domain}`);

const remoteKeys = new Map<string, JWTVerifyGetKey>();
const remoteJwks = (teamDomain: string) => {
  const origin = teamOrigin(teamDomain);
  let keys = remoteKeys.get(origin);
  if (!keys) {
    keys = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", origin));
    remoteKeys.set(origin, keys);
  }
  return keys;
};

/** 利用者のメールアドレスを求める。確かめられなければ null */
const resolveUser = async (req: Request, env: Env, getJwks: (teamDomain: string) => JWTVerifyGetKey) => {
  if (env.STAGE === "local") return env.DEV_USER_EMAIL || null;
  const token = req.headers.get("Cf-Access-Jwt-Assertion");
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  try {
    const { payload } = await jwtVerify(token, getJwks(env.ACCESS_TEAM_DOMAIN), {
      audience: env.ACCESS_AUD,
      issuer: teamOrigin(env.ACCESS_TEAM_DOMAIN),
    });
    return typeof payload.email === "string" && payload.email ? payload.email : null;
  } catch {
    return null;
  }
};

/** テストでは鍵の取得を差し替える */
export const createApp = (getJwks: (teamDomain: string) => JWTVerifyGetKey = remoteJwks) =>
  new Hono<{ Bindings: Env }>().all("/api/*", async (c) => {
    const user = await resolveUser(c.req.raw, c.env, getJwks);
    if (!user) {
      return c.json({ error: { code: "forbidden", message: "利用者を確認できませんでした" } }, 403);
    }
    const headers = new Headers(c.req.raw.headers);
    headers.delete(USER_HEADER);
    headers.set(USER_HEADER, user);
    return c.env.API.fetch(new Request(c.req.raw, { headers }));
  });

export default createApp();
