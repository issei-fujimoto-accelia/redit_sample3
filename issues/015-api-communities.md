---
created_at: 2026-11-25
status: done
type: feature
plan: [W-7]
requirements: [FR-C-1, FR-C-2, FR-C-3, FR-C-4, FR-C-5, FR-C-7, FR-C-8, FR-C-9, FR-C-10, FR-R-5, NFR-14]
requires: agent
---

# 015 コミュニティの API

元計画：[IMPLEMENTATION_PLAN.md W-7](../docs/D2/IMPLEMENTATION_PLAN.md#22-api)

## Background

IMPLEMENTATION_PLAN の W-7 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [010-d1-schema](010-d1-schema.md)
- [011-api-skeleton](011-api-skeleton.md)

## Scope

- `GET /api/me/communities`、`GET /api/communities`、`POST /api/communities`、`GET /api/communities/:id`
- 参加と退会（API_SPEC 4節）

## Out of scope

- 投稿の一覧（016）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 数値の求め方は DATA_DESIGN「コミュニティの数値」に従う

## Acceptance criteria

- [x] `apps/api/test/communities.test.ts` が通る
- [x] `npm test` が通る

## Tests

- FR-C-1：利用者はコミュニティを作成できる
- FR-C-2：コミュニティを作成したとき、システムは作成者をそのコミュニティに参加させる
- FR-C-3：利用者はコミュニティの一覧を表示できる
- FR-C-4：利用者はコミュニティに参加できる
- FR-C-5：利用者は参加中のコミュニティから退会できる
- FR-C-7：システムは、既にある名前のコミュニティの作成を受け付けない
- FR-C-8：システムはコミュニティの参加者数を表示する
- FR-C-9：システムはコミュニティの今日の投稿数を表示する
- FR-C-10：システムはコミュニティの一覧を、参加者の多い順に表示する
- FR-R-5：システムは参加中のコミュニティごとに、未読の投稿の数を表示する
- NFR-14：名前と説明の文字数の上限（`limits.test.ts`）

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| DATA_DESIGN.md 3節 | 文字数は Unicode の文字（コードポイント）で数える | 反映済み |
| IMPLEMENTATION_PLAN.md W-7 | NFR-14 を足す（名前と説明の上限） | 反映済み |

## 実装メモ

- コミュニティの数値（参加者数、今日の投稿数、未読数）は、取得のたびに SQL の副問い合わせで集計する（`src/lib/communities.ts`）。
- 「表示する投稿」は `deleted_at IS NULL AND moderation_status != 'hidden'`（未判定は含む）。
- 日本時間の当日0時は `jstTodayStart`。今日の投稿数はその時刻以降。
- 名前の重複は UNIQUE 制約（COLLATE NOCASE）の違反を 409 `name_taken` にする。
- 入力の検証は `validate()` と `trimmed()`。文字数は `packages/shared` の `charCount` で数える（SPA も同じものを使う）。zod の既定の英語の文は出さない。
- 読めない JSON（Hono の `HTTPException` 400）は 400 `validation_error` にする。
- テスト：`communities.test.ts`（FR-C、FR-R-5 の15件）、`limits.test.ts`（NFR-14 の5件）。道具は `test/api.ts`（`call`、`resetDb`、`insertPost`）。
- レビュー：`docs/work/reviews/2026-11-25-issue-015.md`
