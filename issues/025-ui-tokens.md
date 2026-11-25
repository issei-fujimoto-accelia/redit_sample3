---
created_at: 2026-11-25
status: created
type: feature
plan: [W-17]
requirements: []
ui: [UI-1, UI-2, UI-3, UI-8, UI-9, UI-22, UI-23, UI-24, UI-25, UI-26, UI-27, UI-28, UI-33, UI-34, UI-35, UI-36, UI-48]
requires: agent
---

# 025 トークンの CSS と UI の土台

元計画：[IMPLEMENTATION_PLAN.md W-17](../docs/D2/IMPLEMENTATION_PLAN.md#24-ui-の基盤)

## Background

IMPLEMENTATION_PLAN の W-17 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [012-web-worker](012-web-worker.md)

## Scope

- `design-tokens.json` から CSS を生成し、`apps/web` で使う（生成物を手で書き換えない）
- Tailwind v4、Noto Sans JP の2ウェイト、フォーカスの枠、reduced-motion

## Out of scope

- 部品（026、027）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 色、文字、余白、角丸、影、動きは、トークンから生成した CSS だけを使う

## Acceptance criteria

- [ ] `tokens.py contrast` の NG が0件
- [ ] CSS の生成が `npm` のスクリプトになっている
- [ ] `npm test` が通る
- [ ] `design_check.py all` の ERROR が0件

## Tests

- 自動テストなし。手動の確認は Acceptance criteria に書いた
