// web の Worker のテストの道具。Access の鍵と、api の Worker の差し替え。
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";

export const TEAM = "https://example-team.cloudflareaccess.com";
export const AUD = "test-aud";

export const makeKeys = async () => {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const jwk = { ...(await exportJWK(publicKey)), kid: "k1", alg: "RS256" };
  const jwks = createLocalJWKSet({ keys: [jwk] });
  const sign = (claims: Record<string, unknown>, aud = AUD, iss = TEAM, exp: string | number = "5m") =>
    new SignJWT(claims)
      .setProtectedHeader({ alg: "RS256", kid: "k1" })
      .setAudience(aud)
      .setIssuer(iss)
      .setIssuedAt()
      .setExpirationTime(exp)
      .sign(privateKey);
  return { jwks, sign };
};

/** api の Worker の差し替え。受け取った要求を記録し、200 を返す */
export const makeApi = () => {
  const calls: Request[] = [];
  const api = {
    fetch: async (input: RequestInfo, init?: RequestInit) => {
      const req = new Request(input, init);
      calls.push(req);
      return Response.json({ ok: true, path: new URL(req.url).pathname }, { status: 200 });
    },
  } as unknown as Fetcher;
  return { api, calls };
};

export const baseEnv = (api: Fetcher, overrides: Record<string, string> = {}) => ({
  APP_ENV: "dev",
  STAGE: "deployed",
  ACCESS_TEAM_DOMAIN: TEAM,
  ACCESS_AUD: AUD,
  API: api,
  ...overrides,
});
