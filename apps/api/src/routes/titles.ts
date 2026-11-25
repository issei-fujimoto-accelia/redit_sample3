// タイトル提案（API_SPEC 4節、ARCHITECTURE 4.2節。FR-T-1, FR-T-3）
import { LIMITS } from "@board/shared";
import { Hono } from "hono";
import { z } from "zod";
import { runAI } from "../ai";
import type { AppEnv } from "../lib/user";
import { trimmed, validate } from "../lib/validate";

const body = z.object({
  // 本文が空なら提案しない（FR-T-3）
  body: trimmed({ min: 1, max: LIMITS.postBody.max }, "本文"),
});

const SYSTEM = [
  "あなたは掲示板の投稿のタイトルを考える係です。",
  "利用者の本文を読み、内容が一目で分かる日本語のタイトルを1つだけ、20字以内で書いてください。",
  "例：作り置きは冷蔵で何日もつ？",
  "タイトルだけを出力し、説明や引用符は付けないでください。",
].join("\n");

/** モデルの出力から、最初の空でない行を取り、引用符を除いて上限に収める */
export const toTitle = (text: string) => {
  const line = text
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  const title = (line ?? "").replace(/^[「『"'“]+|[」』"'”]+$/g, "").trim();
  return title ? [...title].slice(0, LIMITS.postTitle.max).join("") : null;
};

export const titles = new Hono<AppEnv>().post("/", validate("json", body), async (c) => {
  const result = await runAI(
    c.env,
    "title",
    { messages: [{ role: "system", content: SYSTEM }, { role: "user", content: c.req.valid("json").body }] },
    // 投稿はまだないため、呼び出しごとの ID を対象の ID にする
    { ref: crypto.randomUUID() },
  );
  // 失敗しても投稿の作成は続けられる（NFR-12）
  return c.json({ title: result.ok ? toTitle(result.text) : null });
});
