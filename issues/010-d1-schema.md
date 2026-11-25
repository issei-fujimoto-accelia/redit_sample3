---
created_at: 2026-11-25
status: done
type: feature
plan: [W-2]
requirements: [NFR-14]
requires: agent
---

# 010 D1 のマイグレーション

元計画：[IMPLEMENTATION_PLAN.md W-2](../docs/D2/IMPLEMENTATION_PLAN.md#21-基盤)

## Background

IMPLEMENTATION_PLAN の W-2 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [009-repo-setup](009-repo-setup.md)

## Scope

- `apps/api/migrations/0001_init.sql`（DATA_DESIGN 2節の全テーブルとインデックス）
- `apps/api/seed/dev.sql`（コミュニティを3つ。DATA_DESIGN 6節）
- テストの前にマイグレーションを当てる設定
- 文字数の上限の値を `packages/shared` に置く（DATA_DESIGN 3節）

## Out of scope

- API のルート

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 文字数の上限は DATA_DESIGN 3節に従う。入力の検証は各 API の Issue で足す

## Acceptance criteria

- [x] マイグレーションを空の D1 に当てられる
- [x] `npm test` が通る

## Tests

- 自動テストなし。NFR-14 の上限は 016、018 の `limits.test.ts` で確かめる

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| ARCHITECTURE.md 3節 | `packages/shared/` に文字数の上限を置く | 反映済み |

## 実装メモ

- CHECK 制約で `moderation_status`、`target_type`、`value`、`depth` の値を制限した（DATA_DESIGN 2節の制約の欄）。
- テストの前のマイグレーションは、`readD1Migrations` を `TEST_MIGRATIONS` として渡し、`test/apply-migrations.ts` で当てる。
- 一時的なテストで、テーブルが作られることと、名前の重複が大文字と小文字を区別せず拒否されることを確かめた（テストは残していない。015 から D1 のテストが入る）。
- `wrangler d1 migrations apply board-db-dev --env dev --local` と seed の投入をローカルで確かめた。npm スクリプト `db:migrate:local`、`db:seed:local` を足した。
- レビュー：`docs/work/reviews/2026-11-25-issue-010.md`
