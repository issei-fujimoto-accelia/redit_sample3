---
created_at: 2026-11-25
status: done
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

- 実装メモ（2026-12-01）：ユーザーがモバイル幅とデスクトップ幅で通しの操作を確かめ、問題なしとした（NFR-15）。見送ったデザインの課題は [final-review.md](../docs/work/design/final-review.md)

## Acceptance criteria

- [x] 全画面の self-check が合格する（不合格。残した課題を [final-review.md](../docs/work/design/final-review.md) にまとめ、ユーザーの判断ですべて見送った）
- [x] conformance の差が直っているか `waivers.md` にある（全画面で差0件。取得中の見出しの差は waivers.md）
- [x] `npm test` が通る

## Tests

- NFR-15：画面は、モバイル幅とデスクトップ幅の両方で使える（手動）
