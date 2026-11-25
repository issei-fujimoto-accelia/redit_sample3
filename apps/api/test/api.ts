// I テストの道具。api の Worker を env と利用者を付けて呼ぶ。
import { env } from "cloudflare:workers";
import app from "../src/index";

export const TARO = "taro@example.com";
export const HANAKO = "hanako@example.com";

export const call = (method: string, path: string, user: string | null = TARO, body?: unknown, testEnv = env) =>
  app.request(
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
  );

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
