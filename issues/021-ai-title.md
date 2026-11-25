---
created_at: 2026-11-25
status: created
type: feature
plan: [W-13]
requirements: [FR-T-1, FR-T-3]
requires: human
---

# 021 タイトル提案の API

元計画：[IMPLEMENTATION_PLAN.md W-13](../docs/D2/IMPLEMENTATION_PLAN.md#23-ai-の機能)

## Background

IMPLEMENTATION_PLAN の W-13 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [011-api-skeleton](011-api-skeleton.md)
- [014-gateway-verify](014-gateway-verify.md)

## Scope

- `POST /api/title-suggestions`

## Out of scope

- 画面（033）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 人：本物のモデルを1回呼び、応答の形を確かめる（課金される）

## Acceptance criteria

- [ ] モデルの応答の形の確認を `docs/work/verify/` に記録した
- [ ] `npm test` が通る

## Tests

- FR-T-1：投稿の作成中に利用者が求めたとき、システムは本文からタイトルの案を表示する
- FR-T-3：本文が空のとき、利用者はタイトル提案を求められない
