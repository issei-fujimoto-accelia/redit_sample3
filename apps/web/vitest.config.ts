import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// web の Worker のテスト（I）。env は各テストで渡すため、wrangler の設定は読まない。
export default defineConfig({
  plugins: [cloudflareTest({ remoteBindings: false, miniflare: { compatibilityDate: "2026-11-16" } })],
  test: { include: ["test/**/*.test.ts"] },
});
