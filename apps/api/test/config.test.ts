// Node で動かす。wrangler.jsonc を読み、env ごとの設定を確かめる（TEST_STRATEGY 6.2節）。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "jsonc-parser";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  parse(readFileSync(join(import.meta.dirname, path), "utf8"));
const api = read("../wrangler.jsonc");
const web = read("../../web/wrangler.jsonc");
const ENVS = ["dev", "production"] as const;
const BINDING_KEYS = ["d1_databases", "ai", "services", "vars", "kv_namespaces", "r2_buckets"];
const MODEL_VARS = ["MODEL_MODERATION", "MODEL_TITLE", "MODEL_SUMMARY", "MODEL_AI_COMMENT"];

describe("wrangler の設定", () => {
  it("NFR-1: web と api は別の Worker で、web は同じ env の api を Service Binding で呼ぶ", () => {
    expect(web.name).not.toBe(api.name);
    for (const env of ENVS) {
      const service = web.env[env].services?.find((s: { binding: string }) => s.binding === "API");
      expect(service?.service).toBe(`${api.name}-${env}`);
    }
  });

  it("NFR-1: api は公開 URL を持たない（ADR-1）", () => {
    for (const env of ENVS) {
      expect(api.env[env].workers_dev).toBe(false);
      expect(api.env[env].preview_urls).toBe(false);
      expect(api.env[env].routes).toBeUndefined();
    }
  });

  it("NFR-6: トップレベルにバインディングを書かない", () => {
    for (const config of [api, web]) {
      for (const key of BINDING_KEYS) expect(config[key]).toBeUndefined();
    }
  });

  it("NFR-6: 本番と開発は、別の Worker 名になる", () => {
    // env の name は上書きしない。Worker 名は <name>-<env> になる（ARCHITECTURE 11.1節）
    for (const env of ENVS) {
      expect(api.env[env].name).toBeUndefined();
      expect(web.env[env].name).toBeUndefined();
    }
    expect(api.name).toBe("board-api");
    expect(web.name).toBe("board-web");
  });

  it("NFR-6: api は env ごとに D1（DB）と AI のバインディングを持つ", () => {
    for (const env of ENVS) {
      expect(api.env[env].d1_databases[0].binding).toBe("DB");
      expect(api.env[env].ai.binding).toBe("AI");
    }
  });

  it("NFR-6: 本番と開発は、別の D1 とゲートウェイを使う", () => {
    const db = (env: string) => api.env[env].d1_databases[0].database_name;
    const gateway = (env: string) => api.env[env].vars.AI_GATEWAY_ID;
    expect(db("dev")).toBe("board-db-dev");
    expect(db("production")).toBe("board-db");
    expect(gateway("dev")).toBe("board-dev");
    expect(gateway("production")).toBe("board-prod");
  });

  it("NFR-6: env ごとに APP_ENV を設定する", () => {
    for (const env of ENVS) {
      expect(api.env[env].vars.APP_ENV).toBe(env);
      expect(web.env[env].vars.APP_ENV).toBe(env);
    }
  });

  it("NFR-13: AI のモデルは Workers AI かゲートウェイのルートだけを指す", () => {
    for (const env of ENVS) {
      for (const name of MODEL_VARS) {
        expect(api.env[env].vars[name]).toMatch(/^(@cf\/|dynamic\/)/);
      }
    }
  });
});
