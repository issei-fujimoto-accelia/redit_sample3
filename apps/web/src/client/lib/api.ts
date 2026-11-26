// api の Worker を Hono RPC で呼ぶ（ADR-2）。web の Worker が /api/* を転送する
import type { AppType } from "@board/api";
import { hc } from "hono/client";

export const api = hc<AppType>("/");
