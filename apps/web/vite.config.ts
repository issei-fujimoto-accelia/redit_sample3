import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
import { defineConfig } from "vite";

// SPA（src/client/）と web の Worker（src/worker.ts）をビルドする（ADR-2）。
// env は CLOUDFLARE_ENV で選ぶ（ARCHITECTURE 11.5節）。CSS は Tailwind v4 とトークンの theme.css（UI-34）。
// 部品の見本ページ（catalog.html）は開発のときだけ配信する（W-18）。vite dev はそのまま配信する。
// ビルドには、モックとの照合のために BUILD_CATALOG=1 を付けたときだけ入れる。デプロイするビルドには入れない
const withCatalog = process.env.BUILD_CATALOG === "1";

// vite dev では、api の Worker も同じ開発サーバーで動かす（auxiliaryWorkers）。
// 別のターミナルの wrangler dev へのサービスバインディング（開発用のレジストリ）は解決できないことがあるため。
// D1 は api を wrangler dev で動かしたときと同じ場所（apps/api/.wrangler/state）を使う。ビルドには入れない
export default defineConfig(({ command }) => ({
  plugins: [
    tailwindcss(),
    cloudflare(
      command === "serve"
        ? { auxiliaryWorkers: [{ configPath: "../api/wrangler.jsonc" }], persistState: { path: "../api/.wrangler/state" } }
        : {},
    ),
  ],
  environments: {
    client: {
      build: {
        rollupOptions: {
          input: {
            main: resolve(import.meta.dirname, "index.html"),
            ...(withCatalog ? { catalog: resolve(import.meta.dirname, "catalog.html") } : {}),
          },
        },
      },
    },
  },
}));
