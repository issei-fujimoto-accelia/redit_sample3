// I テストの道具。api の Worker を env と利用者を付けて呼ぶ。
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { env } from "cloudflare:workers";
import app from "../src/index";
import { makeFakeAi, textReply } from "./fake-ai";

export const TARO = "taro@example.com";
export const HANAKO = "hanako@example.com";

/**
 * env の一部を差し替える。バインディングを引き継ぐため、元の env を prototype にする。
 * env のバインディングは prototype の setter を持つことがあり、代入すると共有の env を書き換えてしまう。
 * そのため代入ではなく、自分のプロパティとして定義する
 */
export const withEnv = (overrides: Record<string, unknown>, base: Cloudflare.Env = env) => {
  const derived = Object.create(base);
  for (const [key, value] of Object.entries(overrides)) {
    Object.defineProperty(derived, key, { value, enumerable: true, writable: true, configurable: true });
  }
  return derived as Cloudflare.Env;
};

/** 既定のテストの env。AI はすべての入力を安全と判定する（本物は呼ばない。TEST_STRATEGY 3節） */
export const defaultEnv = () => withEnv({ AI: makeFakeAi({ fallback: textReply("safe") }).ai });

/** 呼んだ後、応答の後の処理（waitUntil）が終わるまで待つ */
export const call = async (
  method: string,
  path: string,
  user: string | null = TARO,
  body?: unknown,
  testEnv: Cloudflare.Env = defaultEnv(),
) => {
  const ctx = createExecutionContext();
  const res = await app.request(
    path,
    {
      method,
      headers: {
        ...(user ? { "X-Board-User": user } : {}),
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    },
    testEnv,
    ctx,
  );
  await waitOnExecutionContext(ctx);
  return res;
};

/** すべてのテーブルを空にする（テストの間で状態を持ち越さない） */
export const resetDb = async () => {
  await env.DB.batch(
    ["post_reads", "votes", "comments", "posts", "memberships", "communities"].map((t) =>
      env.DB.prepare(`DELETE FROM ${t}`),
    ),
  );
};

/** 投稿を直接入れる（投稿の API より前の Issue で使う） */
export const insertPost = async (p: {
  id: string;
  communityId: string;
  author?: string;
  createdAt?: number;
  status?: "pending" | "passed" | "hidden";
  deletedAt?: number | null;
}) => {
  await env.DB.prepare(
    `INSERT INTO posts (id, community_id, author_id, title, moderation_status, deleted_at, created_at)
     VALUES (?, ?, ?, 't', ?, ?, ?)`,
  )
    .bind(p.id, p.communityId, p.author ?? HANAKO, p.status ?? "passed", p.deletedAt ?? null, p.createdAt ?? Date.now())
    .run();
};
