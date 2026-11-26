// コメントのツリーの操作（SCR-3/comments）。どれも新しいツリーを返し、元を変えない
import type { InferResponseType } from "hono/client";
import type { api } from "./api";

type Detail = Extract<InferResponseType<(typeof api.api.posts)[":id"]["$get"]>, { post: unknown }>;
export type CommentNode = Detail["comments"][number];
export type PostDetail = Detail["post"];

const map = (tree: CommentNode[], f: (c: CommentNode) => CommentNode): CommentNode[] =>
  tree.map((c) => f({ ...c, replies: map(c.replies, f) }));

/** 返信を親の末尾に足す。parentId が null なら投稿へのコメントとして末尾に足す */
export const insertComment = (tree: CommentNode[], parentId: string | null, comment: CommentNode): CommentNode[] =>
  parentId === null ? [...tree, comment] : map(tree, (c) => (c.id === parentId ? { ...c, replies: [...c.replies, comment] } : c));

export const updateComment = (tree: CommentNode[], id: string, fields: Partial<CommentNode>): CommentNode[] =>
  map(tree, (c) => (c.id === id ? { ...c, ...fields } : c));

/** 返信を残す削除済みのコメント */
const hidden = (c: CommentNode): CommentNode => ({ ...c, deleted: true, body: null, author: null });

/**
 * コメントを削除する。返信があれば本文を伏せて残し（FR-K-5）、なければ取り除く。
 * 返信がなくなった削除済みのコメントも取り除く（API は返信のない削除済みを返さない）
 */
export const removeComment = (tree: CommentNode[], id: string): CommentNode[] =>
  tree.flatMap((c) => {
    if (c.id === id) return c.replies.length > 0 ? [hidden(c)] : [];
    const replies = removeComment(c.replies, id);
    if (c.deleted && replies.length === 0) return [];
    return [{ ...c, replies }];
  });

/** 表示の順（深さ優先）で、新着のコメントの id（FR-R-6 の「次の新着へ」の順） */
export const newCommentIds = (tree: CommentNode[]): string[] => tree.flatMap((c) => [...(c.isNew ? [c.id] : []), ...newCommentIds(c.replies)]);

export const countDescendants = (c: CommentNode): number => c.replies.reduce((n, r) => n + 1 + countDescendants(r), 0);

const findPath = (tree: CommentNode[], id: string, path: string[]): string[] | null => {
  for (const c of tree) {
    if (c.id === id) return path;
    const found = findPath(c.replies, id, [...path, c.id]);
    if (found) return found;
  }
  return null;
};

/** 根から順に、祖先の id。畳んだ返信の中の新着へ移るときに開くため。見つからなければ空 */
export const ancestorsOf = (tree: CommentNode[], id: string): string[] => findPath(tree, id, []) ?? [];

/** ツリーのコメントの数（伏せたものも含む） */
export const countNodes = (tree: CommentNode[]): number => tree.reduce((n, c) => n + 1 + countNodes(c.replies), 0);

export const findComment = (tree: CommentNode[], id: string): CommentNode | null => {
  for (const c of tree) {
    if (c.id === id) return c;
    const f = findComment(c.replies, id);
    if (f) return f;
  }
  return null;
};
