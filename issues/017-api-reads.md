---
created_at: 2026-11-25
status: created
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

- [ ] AC-17：投稿を開いた後に一覧へ戻ると、その投稿の新着の印が消える
- [ ] AC-18：投稿を再び開くと、前回の後に追加されたコメントにだけ新着の印が付く
- [ ] `reads.test.ts` が通る
- [ ] `npm test` が通る

## Tests

- FR-R-1：利用者が投稿を開いたとき、システムはその投稿を既読にする
- FR-R-2：システムは一覧で、未読の投稿に新着の印を付ける
- FR-R-3：システムは、利用者が前回その投稿を開いた後のコメントに新着の印を付ける
- FR-R-4：システムは一覧の投稿に、新着コメントの数を表示する
- FR-R-7：システムは、利用者が作成した投稿とコメントを、その利用者には既読として扱う
