---
created_at: 2026-11-25
status: created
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

## Out of scope

- API のルート

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 文字数の上限は DATA_DESIGN 3節に従う。入力の検証は各 API の Issue で足す

## Acceptance criteria

- [ ] マイグレーションを空の D1 に当てられる
- [ ] `npm test` が通る

## Tests

- 自動テストなし。NFR-14 の上限は 016、018 の `limits.test.ts` で確かめる
