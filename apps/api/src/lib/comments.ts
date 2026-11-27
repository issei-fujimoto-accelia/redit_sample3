// コメントの取得と、API の Comment の形（API_SPEC 2節、4節の GET /api/posts/:id）
import { iso } from "./time";
import { authorName } from "./user";

export type Comment = {
  id: string;
  parentId: string | null;
  depth: number;
  body: string | null;
  deleted: boolean;
  author: { name: string; isMe: boolean } | null;
  isAi: boolean;
  aiModel: string | null;
  score: number;
  myVote: 1 | -1 | 0;
  moderation: "pending" | "passed";
  isNew: boolean;
  createdAt: string;
  replies: Comment[];
};

type Row = {
  id: string;
  parent_id: string | null;
  depth: number;
  author_id: string | null;
  body: string;
  is_ai: number;
  ai_model: string | null;
  score: number;
  moderation_status: "pending" | "passed" | "hidden";
  deleted_at: number | null;
  created_at: number;
  my_vote: number | null;
};

/** 表示するコメント（削除済みと非表示を除く。comment_count と同じ範囲。DATA_DESIGN 4.3節） */
export const VISIBLE_COMMENT = "k.deleted_at IS NULL AND k.moderation_status != 'hidden'";

/** lastReadAt：この取得の前に投稿を開いた時刻。未読（null）なら新着の印を付けない（FR-R-3） */
export const toComment = (r: Row, user: string, lastReadAt: number | null = null): Comment => {
  // 非表示も削除済みと同じく本文を伏せる（返信があるときだけ残る。DATA_DESIGN 4.1節）
  const deleted = r.deleted_at !== null || r.moderation_status === "hidden";
  return {
    id: r.id,
    parentId: r.parent_id,
    depth: r.depth,
    body: deleted ? null : r.body,
    deleted,
    author: deleted || r.is_ai || !r.author_id ? null : { name: authorName(r.author_id), isMe: r.author_id === user },
    isAi: Boolean(r.is_ai),
    aiModel: r.ai_model,
    score: r.score,
    myVote: r.my_vote === 1 ? 1 : r.my_vote === -1 ? -1 : 0,
    moderation: r.moderation_status === "pending" ? "pending" : "passed",
    // 前回開いた後に、自分以外が作成した表示するコメント（FR-R-3, FR-R-7）
    isNew:
      !deleted && lastReadAt !== null && r.created_at > lastReadAt && (r.author_id === null || r.author_id !== user),
    createdAt: iso(r.created_at),
    replies: [],
  };
};

const COMMENT_SELECT = `
  SELECT k.id, k.parent_id, k.depth, k.author_id, k.body, k.is_ai, k.ai_model, k.score,
    k.moderation_status, k.deleted_at, k.created_at,
    (SELECT v.value FROM votes v WHERE v.target_type = 'comment' AND v.target_id = k.id AND v.user_id = ?1) AS my_vote
  FROM comments k`;

/** 投稿の表示するコメントの数を数え直す（DATA_DESIGN 4.3節）。同時の更新でもずれない */
export const recountComments = (db: D1Database, postId: string) =>
  db
    .prepare(`UPDATE posts SET comment_count = (SELECT COUNT(*) FROM comments k WHERE k.post_id = ?1 AND ${VISIBLE_COMMENT}) WHERE id = ?1`)
    .bind(postId);

export const findComment = async (db: D1Database, user: string, id: string) => {
  const row = await db.prepare(`${COMMENT_SELECT} WHERE k.id = ?2`).bind(user, id).first<Row>();
  return row ? toComment(row, user) : null;
};

/**
 * コメントの直下の、表示する返信を古い順に返す（FR-A-9。AI の返信が届いたかを画面が確かめる）。
 * 既読の時刻は使わず、動かさない（isNew は false）。返信の返信は含めない
 */
export const directReplies = async (db: D1Database, user: string, parentId: string) => {
  const { results } = await db
    .prepare(`${COMMENT_SELECT} WHERE k.parent_id = ?2 AND ${VISIBLE_COMMENT} ORDER BY k.created_at, k.id`)
    .bind(user, parentId)
    .all<Row>();
  return results.map((r) => toComment(r, user));
};

/**
 * 投稿のコメントを古い順の入れ子にする。
 * 削除済みと非表示は、表示する返信があるときだけ本文を伏せて残す（FR-K-5、DATA_DESIGN 4.1節）。
 */
export const commentTree = async (db: D1Database, user: string, postId: string, lastReadAt: number | null) => {
  const { results } = await db
    .prepare(`${COMMENT_SELECT} WHERE k.post_id = ?2 ORDER BY k.created_at, k.id`)
    .bind(user, postId)
    .all<Row>();
  const nodes = new Map(results.map((r) => [r.id, toComment(r, user, lastReadAt)]));
  const roots: Comment[] = [];
  for (const node of nodes.values()) {
    if (node.parentId === null) roots.push(node);
    else nodes.get(node.parentId)?.replies.push(node);
  }
  const prune = (list: Comment[]): Comment[] =>
    list.flatMap((c) => {
      c.replies = prune(c.replies);
      return c.deleted && c.replies.length === 0 ? [] : [c];
    });
  return prune(roots);
};
