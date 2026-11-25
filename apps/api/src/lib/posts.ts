// 投稿の取得と、API の Post の形（API_SPEC 2節）
import { VISIBLE_POST } from "./communities";
import { iso } from "./time";
import { authorName } from "./user";

export type Post = {
  id: string;
  community: { id: string; name: string };
  title: string;
  body: string;
  author: { name: string; isMe: boolean };
  score: number;
  myVote: 1 | -1 | 0;
  commentCount: number;
  unread: boolean;
  newCommentCount: number;
  moderation: "pending" | "passed";
  createdAt: string;
};

type Row = {
  id: string;
  community_id: string;
  community_name: string;
  title: string;
  body: string;
  author_id: string;
  score: number;
  my_vote: number | null;
  comment_count: number;
  moderation_status: "pending" | "passed";
  created_at: number;
};

/** ?1 = 利用者。表示する投稿だけを選ぶ */
export const POST_SELECT = `
  SELECT p.id, p.community_id, c.name AS community_name, p.title, p.body, p.author_id, p.score,
    p.comment_count, p.moderation_status, p.created_at,
    (SELECT v.value FROM votes v WHERE v.target_type = 'post' AND v.target_id = p.id AND v.user_id = ?1) AS my_vote
  FROM posts p JOIN communities c ON c.id = p.community_id
  WHERE ${VISIBLE_POST}`;

export const toPost = (r: Row, user: string): Post => ({
  id: r.id,
  community: { id: r.community_id, name: r.community_name },
  title: r.title,
  body: r.body,
  author: { name: authorName(r.author_id), isMe: r.author_id === user },
  score: r.score,
  myVote: r.my_vote === 1 ? 1 : r.my_vote === -1 ? -1 : 0,
  commentCount: r.comment_count,
  // 未読と新着コメントは 017 で求める
  unread: false,
  newCommentCount: 0,
  moderation: r.moderation_status,
  createdAt: iso(r.created_at),
});

export const queryPosts = async (db: D1Database, user: string, rest: string, ...binds: unknown[]) => {
  const { results } = await db.prepare(`${POST_SELECT} ${rest}`).bind(user, ...binds).all<Row>();
  return results.map((r) => toPost(r, user));
};

export const findPost = async (db: D1Database, user: string, id: string) =>
  (await queryPosts(db, user, "AND p.id = ?2", id))[0] ?? null;

/** 並び（FR-C-6、FR-H-2、FR-H-3） */
export const ORDER_BY = {
  new: "ORDER BY p.created_at DESC, p.id",
  top: "ORDER BY p.score DESC, p.created_at DESC, p.id",
} as const;
