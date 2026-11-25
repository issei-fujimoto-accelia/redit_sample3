---
created_at: 2026-11-25
status: done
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

- [x] `posts.test.ts`、`feed.test.ts`、`limits.test.ts` が通る
- [x] `npm test` が通る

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

## 実装メモ

- 投稿の取得は `src/lib/posts.ts` の `POST_SELECT`（表示する投稿だけ）。`myVote` は votes から求める。
- `unread` と `newCommentCount` は仮の値（false、0）。017 で求める。
- `GET /api/posts/:id` の `comments` は仮の空配列。018 で組み立てる（018 の Scope と Tests に足した）。
- 投稿はモデレーションを呼ばずに `passed` で保存する。020 で判定を足す。
- 削除は作成者だけ（403）。ない投稿、削除済み、非表示は 404。行は消さず `deleted_at` を入れる。
- 並びは新着順 `created_at DESC`、人気順 `score DESC, created_at DESC`。最後に `id` で順を固定する。
- テスト：`posts.test.ts`（FR-P の13件）、`feed.test.ts`（FR-C-6、FR-H の9件）、`limits.test.ts`（タイトルと本文の2件を追加）
- レビュー：`docs/work/reviews/2026-11-25-issue-016.md`
