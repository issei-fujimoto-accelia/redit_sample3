// api の Worker（ARCHITECTURE 2節）。ルートは機能ごとに src/routes/ に置く。
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { apiError } from "./lib/errors";
import { type AppEnv, requireUser } from "./lib/user";
import { comments, postComments } from "./routes/comments";
import { communities } from "./routes/communities";
import { me } from "./routes/me";
import { communityPosts, homePosts, posts } from "./routes/posts";
import { summary } from "./routes/summary";
import { titles } from "./routes/titles";
import { votes } from "./routes/votes";

const app = new Hono<AppEnv>()
  .basePath("/api")
  .use(requireUser)
  .route("/me", me)
  .route("/communities/:id/posts", communityPosts)
  .route("/communities", communities)
  .route("/home/posts", homePosts)
  .route("/posts/:id/comments", postComments)
  .route("/posts/:id/summary", summary)
  .route("/posts", posts)
  .route("/comments", comments)
  .route("/votes", votes)
  .route("/title-suggestions", titles);

app.notFound((c) => apiError(c, 404, "not_found", "見つかりません"));
app.onError((err, c) => {
  // 読めない JSON などの入力の誤り（Hono のバリデーターが投げる）は 400 にする（API_SPEC 1.2節）
  if (err instanceof HTTPException && err.status === 400) {
    return apiError(c, 400, "validation_error", "入力が正しくありません");
  }
  console.error(err);
  return apiError(c, 500, "internal_error", "処理に失敗しました");
});

/** Hono RPC の型（ADR-2）。SPA は packages/shared から使う */
export type AppType = typeof app;
export default app;
