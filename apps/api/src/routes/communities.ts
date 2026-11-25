// コミュニティ（API_SPEC 4節。FR-C-1〜FR-C-5, FR-C-7〜FR-C-10）
import { LIMITS } from "@board/shared";
import { Hono } from "hono";
import { z } from "zod";
import { findCommunity, queryCommunities } from "../lib/communities";
import { apiError } from "../lib/errors";
import type { AppEnv } from "../lib/user";
import { PAGE_SIZE, pageQuery, trimmed, validate } from "../lib/validate";

const createBody = z.object({
  name: trimmed(LIMITS.communityName, "名前"),
  description: trimmed(LIMITS.communityDescription, "説明").default(""),
});

const isUniqueViolation = (err: unknown) => String(err).includes("UNIQUE constraint failed");

export const communities = new Hono<AppEnv>()
  .get("/", validate("query", pageQuery), async (c) => {
    const { page } = c.req.valid("query");
    const rows = await queryCommunities(
      c.env.DB,
      c.var.user,
      "ORDER BY member_count DESC, c.name ASC LIMIT ?3 OFFSET ?4",
      PAGE_SIZE + 1,
      (page - 1) * PAGE_SIZE,
    );
    return c.json({ items: rows.slice(0, PAGE_SIZE), hasNext: rows.length > PAGE_SIZE });
  })
  .post("/", validate("json", createBody), async (c) => {
    const { name, description } = c.req.valid("json");
    const id = crypto.randomUUID();
    const now = Date.now();
    try {
      // 作成者を参加させる（FR-C-2）
      await c.env.DB.batch([
        c.env.DB.prepare(
          "INSERT INTO communities (id, name, description, author_id, created_at) VALUES (?, ?, ?, ?, ?)",
        ).bind(id, name, description, c.var.user, now),
        c.env.DB.prepare("INSERT INTO memberships (community_id, user_id, created_at) VALUES (?, ?, ?)").bind(
          id,
          c.var.user,
          now,
        ),
      ]);
    } catch (err) {
      if (isUniqueViolation(err)) return apiError(c, 409, "name_taken", "その名前は使われています", [{ field: "name" }]);
      throw err;
    }
    const created = await findCommunity(c.env.DB, c.var.user, id);
    return c.json(created!, 201);
  })
  .get("/:id", async (c) => {
    const found = await findCommunity(c.env.DB, c.var.user, c.req.param("id"));
    if (!found) return apiError(c, 404, "not_found", "コミュニティが見つかりません");
    return c.json(found);
  })
  .put("/:id/membership", async (c) => {
    const id = c.req.param("id");
    if (!(await findCommunity(c.env.DB, c.var.user, id))) {
      return apiError(c, 404, "not_found", "コミュニティが見つかりません");
    }
    await c.env.DB.prepare(
      "INSERT OR IGNORE INTO memberships (community_id, user_id, created_at) VALUES (?, ?, ?)",
    )
      .bind(id, c.var.user, Date.now())
      .run();
    return c.json((await findCommunity(c.env.DB, c.var.user, id))!);
  })
  .delete("/:id/membership", async (c) => {
    const id = c.req.param("id");
    if (!(await findCommunity(c.env.DB, c.var.user, id))) {
      return apiError(c, 404, "not_found", "コミュニティが見つかりません");
    }
    await c.env.DB.prepare("DELETE FROM memberships WHERE community_id = ? AND user_id = ?").bind(id, c.var.user).run();
    return c.json((await findCommunity(c.env.DB, c.var.user, id))!);
  });
