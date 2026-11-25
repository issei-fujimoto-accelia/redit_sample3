// api の Worker（ARCHITECTURE 2節）。ルートは機能ごとに src/routes/ に置く。
import { Hono } from "hono";
import { apiError } from "./lib/errors";
import { type AppEnv, requireUser } from "./lib/user";
import { me } from "./routes/me";

const app = new Hono<AppEnv>()
  .basePath("/api")
  .use(requireUser)
  .route("/me", me);

app.notFound((c) => apiError(c, 404, "not_found", "見つかりません"));
app.onError((err, c) => {
  console.error(err);
  return apiError(c, 500, "internal_error", "処理に失敗しました");
});

/** Hono RPC の型（ADR-2）。SPA は packages/shared から使う */
export type AppType = typeof app;
export default app;
