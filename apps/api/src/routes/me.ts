import { Hono } from "hono";
import { type AppEnv, authorName } from "../lib/user";

export const me = new Hono<AppEnv>().get("/", (c) => c.json({ name: authorName(c.var.user) }));
