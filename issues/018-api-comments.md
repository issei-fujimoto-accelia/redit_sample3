---
created_at: 2026-11-25
status: created
type: feature
plan: [W-10]
requirements: [FR-K-1, FR-K-2, FR-K-4, FR-K-5, FR-K-6, NFR-14]
requires: agent
---

# 018 コメントの API

元計画：[IMPLEMENTATION_PLAN.md W-10](../docs/D2/IMPLEMENTATION_PLAN.md#22-api)

## Background

IMPLEMENTATION_PLAN の W-10 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [016-api-posts-feed](016-api-posts-feed.md)

## Scope

- `POST /api/posts/:id/comments`、`DELETE /api/comments/:id`
- 返信の深さに上限を設けない。削除済みは本文を伏せて返信を残す
- `GET /api/posts/:id` の `comments`（古い順、`replies` の入れ子、非表示と返信のない削除済みを除く。016 で仮置き）

## Out of scope

- モデレーション（020）、AI コメント（023）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。

## Acceptance criteria

- [ ] AC-19：深さ8のコメントに返信を作成でき、投稿の詳細に表示される
- [ ] `comments.test.ts` と `limits.test.ts` が通る
- [ ] `npm test` が通る

## Tests

- FR-K-1：利用者は投稿にコメントを作成できる
- FR-K-2：利用者はコメントに返信を作成できる
- FR-K-4：コメントの作成者はコメントを削除できる
- FR-K-5：返信があるコメントを削除したとき、システムは本文を伏せて返信を残す
- FR-K-6：利用者は、どの深さのコメントにも返信を作成できる
- NFR-14：コメントの本文の上限（`limits.test.ts`）
- FR-P-3：投稿の取得で、コメントを古い順の入れ子で返す
- FR-P-5：削除した投稿のコメントは表示しない
