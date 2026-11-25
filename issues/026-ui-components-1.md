---
created_at: 2026-11-25
status: created
type: feature
plan: [W-18]
requirements: []
ui: [UI-5, UI-6, UI-7, UI-29, UI-37, UI-38]
refs: [CMP-1, CMP-2, CMP-3, CMP-4, CMP-5, CMP-6, CMP-7, CMP-8, CMP-9]
requires: agent
---

# 026 共通部品（1）と部品の見本ページ

元計画：[IMPLEMENTATION_PLAN.md W-18](../docs/D2/IMPLEMENTATION_PLAN.md#24-ui-の基盤)

## Background

IMPLEMENTATION_PLAN の W-18 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [025-ui-tokens](025-ui-tokens.md)

## Scope

- CMP-1 から CMP-9 を hono/jsx の部品にする
- 部品の見本ページ（開発のときだけ配信）

## Out of scope

- CMP-10 以降（027）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 各部品は `components/CMP-N.md` の受け取る値、状態と変種、アクセシビリティを満たす
- モックと同じ `data-ui` を付ける

## Acceptance criteria

- [ ] 見本ページを `components.html` と `ui_diff.py` で照合し、差を直すか `waivers.md` に書いた
- [ ] `npm test` が通る
- [ ] `design_check.py all` の ERROR が0件

## Tests

- 自動テストなし。手動の確認は Acceptance criteria に書いた
