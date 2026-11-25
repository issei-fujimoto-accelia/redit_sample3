import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// U（Node）と I（workerd）を分ける（TEST_STRATEGY 2節）。
const NODE_TESTS = ["test/config.test.ts", "test/ai.test.ts"];

export default defineConfig({
  test: {
    passWithNoTests: true,
    projects: [
      { test: { name: "node", environment: "node", include: NODE_TESTS } },
      {
        plugins: [
          cloudflareTest({
            // AI はテストで差し替える。本物（リモート）には接続しない（TEST_STRATEGY 3節）
            remoteBindings: false,
            wrangler: { configPath: "./wrangler.jsonc", environment: "dev" },
          }),
        ],
        test: { name: "workers", include: ["test/**/*.test.ts"], exclude: NODE_TESTS },
      },
    ],
  },
});
