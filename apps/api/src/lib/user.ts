// 利用者の受け取り（API_SPEC 1.1節、ADR-3）。web の Worker が X-Board-User にメールアドレスを入れる。
import { createMiddleware } from "hono/factory";
import { apiError } from "./errors";

export type AppEnv = { Bindings: Cloudflare.Env; Variables: { user: string } };

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  const user = c.req.header("X-Board-User");
  if (!user) return apiError(c, 401, "unauthenticated", "利用者を確認できませんでした");
  c.set("user", user);
  await next();
});

/** 表示名：メールアドレスの @ より前（GLOSSARY「表示名」、DATA_DESIGN 5節） */
export const authorName = (email: string) => email.split("@")[0] ?? email;
