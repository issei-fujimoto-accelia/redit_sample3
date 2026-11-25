---
created_at: 2026-11-25
status: done
type: feature
plan: [W-10]
requirements: [FR-K-1, FR-K-2, FR-K-4, FR-K-5, FR-K-6, FR-P-3, FR-P-5, NFR-14]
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

- [x] AC-19：深さ8のコメントに返信を作成でき、投稿の詳細に表示される
- [x] `comments.test.ts` と `limits.test.ts` が通る
- [x] `npm test` が通る

## Tests

- FR-K-1：利用者は投稿にコメントを作成できる
- FR-K-2：利用者はコメントに返信を作成できる
- FR-K-4：コメントの作成者はコメントを削除できる
- FR-K-5：返信があるコメントを削除したとき、システムは本文を伏せて返信を残す
- FR-K-6：利用者は、どの深さのコメントにも返信を作成できる
- NFR-14：コメントの本文の上限（`limits.test.ts`）
- FR-P-3：投稿の取得で、コメントを古い順の入れ子で返す
- FR-P-5：削除した投稿のコメントは表示しない

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| API_SPEC.md 4節 GET /api/posts/:id | 削除済みと非表示は、表示する返信があるときだけ本文を伏せて残す | 反映済み |
| DATA_DESIGN.md 4.1節 | 非表示のコメントに返信があるときの扱い | 反映済み |
| TEST_STRATEGY.md 6.1節 | FR-P-3、FR-P-5 のコメントの表示は `comments.test.ts` | 反映済み |

## 実装メモ

- コメントの木は `src/lib/comments.ts` の `commentTree`。全コメントを古い順に読み、入れ子にしてから、返信のない削除済みと非表示を除く。
- 非表示のコメントに返信があるときは、削除済みと同じく `deleted: true`、本文と作成者を null にして残す。`comment_count`（表示するコメントの数）と画面の数をそろえるため。
- `comment_count` は作成と削除のたびに数え直す（`recountComments`）。同時の削除でもずれない。
- 返信先は同じ投稿の表示するコメントに限る（400 `invalid_parent`）。`parentId` の空文字は 400 `validation_error`。
- 削除は作成者だけ（403）。ないコメント、削除済み、非表示、投稿が表示されないものは 404。
- `isNew` は仮の値（false）。017 で求める。モデレーションは 020、AI コメントと `aiRequested` は 023。
- テスト：`comments.test.ts`（FR-K、FR-P-3、FR-P-5、AC-19 の16件）、`limits.test.ts`（コメントの本文の1件）
- レビュー：`docs/work/reviews/2026-11-25-issue-018.md`
