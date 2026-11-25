import { Hono } from "hono";
import { queryCommunities } from "../lib/communities";
import { type AppEnv, authorName } from "../lib/user";

export const me = new Hono<AppEnv>()
  .get("/", (c) => c.json({ name: authorName(c.var.user) }))
  // 参加中のコミュニティを名前の順にすべて返す。サイドバーの未読数に使う（FR-R-5）
  .get("/communities", async (c) => {
    const items = await queryCommunities(
      c.env.DB,
      c.var.user,
      "WHERE EXISTS (SELECT 1 FROM memberships m WHERE m.community_id = c.id AND m.user_id = ?1) ORDER BY c.name ASC",
    );
    return c.json({ items });
  });
