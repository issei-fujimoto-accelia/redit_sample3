// コメントのツリーの操作（U）。送信、削除、投票、新着への移動、畳む
import { describe, expect, it } from "vitest";
import {
  type CommentNode,
  ancestorsOf,
  countDescendants,
  insertComment,
  newCommentIds,
  removeComment,
  updateComment,
} from "../src/client/lib/commentTree";

const c = (id: string, replies: CommentNode[] = [], extra: Partial<CommentNode> = {}): CommentNode => ({
  id,
  parentId: null,
  depth: 1,
  body: id,
  deleted: false,
  author: { name: id, isMe: false },
  isAi: false,
  aiModel: null,
  score: 0,
  myVote: 0,
  moderation: "passed",
  isNew: false,
  createdAt: "2026-11-26T00:00:00Z",
  replies,
  ...extra,
});

describe("insertComment", () => {
  it("parentId が null なら末尾に足す", () => {
    expect(insertComment([c("a")], null, c("b")).map((x) => x.id)).toEqual(["a", "b"]);
  });
  it("返信は親の replies の末尾に足す", () => {
    const tree = insertComment([c("a", [c("a1")])], "a", c("a2"));
    expect(tree[0].replies.map((x) => x.id)).toEqual(["a1", "a2"]);
  });
  it("深い返信にも足せる", () => {
    const tree = insertComment([c("a", [c("b", [c("c")])])], "c", c("d"));
    expect(tree[0].replies[0].replies[0].replies[0].id).toBe("d");
  });
});

describe("removeComment", () => {
  it("返信がなければ取り除く", () => {
    expect(removeComment([c("a"), c("b")], "a").map((x) => x.id)).toEqual(["b"]);
  });
  it("返信があれば本文を伏せて残す（FR-K-5）", () => {
    const [a] = removeComment([c("a", [c("a1")])], "a");
    expect(a).toMatchObject({ id: "a", deleted: true, body: null, author: null });
    expect(a.replies).toHaveLength(1);
  });
  it("存在しない id なら変えない", () => {
    expect(removeComment([c("a")], "x").map((x) => x.id)).toEqual(["a"]);
  });
  it("削除済みが2段続くとき、末端を消すと祖先も消える", () => {
    const gone = { deleted: true, body: null, author: null };
    expect(removeComment([c("a", [c("b", [c("c")], gone)], gone)], "c")).toEqual([]);
  });
  it("削除済みの親の最後の返信を消すと、親も消える", () => {
    const tree = removeComment([c("a", [c("a1")], { deleted: true, body: null, author: null })], "a1");
    expect(tree).toEqual([]);
  });
});

describe("updateComment", () => {
  it("一致する id の値を変える", () => {
    const tree = updateComment([c("a", [c("b")])], "b", { score: 3, myVote: 1 });
    expect(tree[0].replies[0]).toMatchObject({ score: 3, myVote: 1 });
  });
});

describe("newCommentIds", () => {
  it("表示の順（深さ優先）に新着の id を返す", () => {
    const tree = [c("a", [c("a1", [], { isNew: true }), c("a2")]), c("b", [], { isNew: true })];
    expect(newCommentIds(tree)).toEqual(["a1", "b"]);
  });
});

describe("countDescendants と ancestorsOf", () => {
  const tree = [c("a", [c("b", [c("c"), c("d", [c("e")])])])];
  it("子孫の数", () => expect(countDescendants(tree[0].replies[0])).toBe(3));
  it("祖先の id（近い順ではなく根から）", () => expect(ancestorsOf(tree, "e")).toEqual(["a", "b", "d"]));
  it("見つからなければ空", () => expect(ancestorsOf(tree, "x")).toEqual([]));
  it("根の段は空、直下の子は親だけ", () => {
    expect(ancestorsOf(tree, "a")).toEqual([]);
    expect(ancestorsOf(tree, "b")).toEqual(["a"]);
  });
});
