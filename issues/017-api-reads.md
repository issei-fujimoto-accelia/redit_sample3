---
created_at: 2026-11-25
status: done
type: feature
plan: [W-9]
requirements: [FR-R-1, FR-R-2, FR-R-3, FR-R-4, FR-R-7]
requires: agent
---

# 017 既読と新着の API

元計画：[IMPLEMENTATION_PLAN.md W-9](../docs/D2/IMPLEMENTATION_PLAN.md#22-api)

## Background

IMPLEMENTATION_PLAN の W-9 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [016-api-posts-feed](016-api-posts-feed.md)

## Scope

- `post_reads` の記録、一覧の `unread` と `newCommentCount`、コメントの `isNew`（DATA_DESIGN「未読と新着コメントの求め方」）

## Out of scope

- 画面の新着の印

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。

## Acceptance criteria

- [x] AC-17：投稿を開いた後に一覧へ戻ると、その投稿の新着の印が消える
- [x] AC-18：投稿を再び開くと、前回の後に追加されたコメントにだけ新着の印が付く
- [x] `reads.test.ts` が通る
- [x] `npm test` が通る

## Tests

- FR-R-1：利用者が投稿を開いたとき、システムはその投稿を既読にする
- FR-R-2：システムは一覧で、未読の投稿に新着の印を付ける
- FR-R-3：システムは、利用者が前回その投稿を開いた後のコメントに新着の印を付ける
- FR-R-4：システムは一覧の投稿に、新着コメントの数を表示する
- FR-R-7：システムは、利用者が作成した投稿とコメントを、その利用者には既読として扱う

## 実装メモ

- 投稿の取得に `post_reads` を LEFT JOIN し、`unread`（行がない）と `newCommentCount`（既読の投稿の、前回開いた後に自分以外が作成した表示するコメント）を求める。AI コメント（作成者なし）は新着に含める。
- `GET /api/posts/:id` は、取得の前の `last_read_at` で `unread`、`newCommentCount`、`isNew` を求め、取得の後に既読にする。既読の時刻は取得の前に決める（取得中のコメントを取りこぼさない）。
- 投稿の作成と、作成者の既読の記録は同じ batch（FR-R-7）。コメントの作成では既読の時刻を変えない。
- 削除済みと非表示で本文を伏せたコメントには新着の印を付けない。
- テスト：`reads.test.ts`（FR-R-1、FR-R-2、FR-R-3、FR-R-4、FR-R-7、AC-17、AC-18 の9件）
- レビュー：`docs/work/reviews/2026-11-25-issue-017.md`
