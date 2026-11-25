---
created_at: 2026-11-25
status: created
type: feature
plan: [W-28]
requirements: [NFR-15]
refs: [FLW-1, FLW-2, FLW-3, FLW-4, FLW-5, FLW-6, FLW-7, FLW-8]
requires: human
---

# 037 全画面の通しの確認

元計画：[IMPLEMENTATION_PLAN.md W-28](../docs/D2/IMPLEMENTATION_PLAN.md#26-仕上げ)

## Background

IMPLEMENTATION_PLAN の W-28 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [036-deploy-dev-verify](036-deploy-dev-verify.md)

## Scope

- モバイル幅とデスクトップ幅で FLW を通す
- 全画面の design-review self-check と conformance

## Out of scope

- 新しい機能

## Implementation notes

- 人：通しの操作と結果の判断
- 見つかった差は直す側（文書、モック、実装）を決め、変更 Issue にする

## Acceptance criteria

- [ ] 全画面の self-check が合格する
- [ ] conformance の差が直っているか `waivers.md` にある
- [ ] `npm test` が通る

## Tests

- NFR-15：画面は、モバイル幅とデスクトップ幅の両方で使える（手動）
