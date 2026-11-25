import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// SPA（src/client/）と web の Worker（src/worker.ts）をビルドする（ADR-2）。
// env は CLOUDFLARE_ENV で選ぶ（ARCHITECTURE 11.5節）。
export default defineConfig({
  plugins: [cloudflare()],
});
