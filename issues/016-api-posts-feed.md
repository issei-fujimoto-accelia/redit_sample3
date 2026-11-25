---
created_at: 2026-11-25
status: created
type: feature
plan: [W-8]
requirements: [FR-P-1, FR-P-2, FR-P-3, FR-P-4, FR-P-5, FR-C-6, FR-H-1, FR-H-2, FR-H-3, NFR-14]
requires: agent
---

# 016 投稿とフィードの API

元計画：[IMPLEMENTATION_PLAN.md W-8](../docs/D2/IMPLEMENTATION_PLAN.md#22-api)

## Background

IMPLEMENTATION_PLAN の W-8 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [015-api-communities](015-api-communities.md)

## Scope

- 投稿の作成、取得、削除
- `GET /api/communities/:id/posts`、`GET /api/home/posts`（新着順と人気順）

## Out of scope

- モデレーション（020）
- 既読（017）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 作成時のモデレーションは 020 で足す。ここでは呼ばない

## Acceptance criteria

- [ ] `posts.test.ts`、`feed.test.ts`、`limits.test.ts` が通る
- [ ] `npm test` が通る

## Tests

- FR-P-1：利用者はコミュニティに、タイトルと本文を持つ投稿を作成できる
- FR-P-2：利用者は参加していないコミュニティにも投稿を作成できる
- FR-P-3：利用者は投稿とそのコメントを表示できる
- FR-P-4：投稿の作成者は投稿を削除できる
- FR-P-5：投稿を削除したとき、システムはその投稿とコメントを表示しない
- FR-C-6：利用者はコミュニティの投稿を新着順と人気順で表示できる
- FR-H-1：システムはホームに、参加中のコミュニティの投稿を表示する
- FR-H-2：利用者はホームの投稿を新着順と人気順で並べ替えられる
- FR-H-3：人気順のとき、システムはスコアの降順に並べ、同点は新しい順にする
- NFR-14：システムは、各文章の文字数を `DATA_DESIGN.md` の上限で制限する
