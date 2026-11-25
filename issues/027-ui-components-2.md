---
created_at: 2026-11-25
status: created
type: feature
plan: [W-18]
requirements: []
ui: [UI-30, UI-32, UI-49, UI-50]
refs: [CMP-10, CMP-11, CMP-12, CMP-13, CMP-14, CMP-15, CMP-16, CMP-17]
requires: agent
---

# 027 共通部品（2）

元計画：[IMPLEMENTATION_PLAN.md W-18](../docs/D2/IMPLEMENTATION_PLAN.md#24-ui-の基盤)

## Background

IMPLEMENTATION_PLAN の W-18 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [026-ui-components-1](026-ui-components-1.md)

## Scope

- CMP-10 から CMP-17 を hono/jsx の部品にし、見本ページに加える

## Out of scope

- 画面

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- CMP-17 は開いている間フォーカスを閉じ込め、Esc で閉じ、閉じたら開いた要素へ戻す（UI-50）
- モックと同じ `data-ui` を付ける

## Acceptance criteria

- [ ] 見本ページを `components.html` と `ui_diff.py` で照合し、差を直すか `waivers.md` に書いた
- [ ] `npm test` が通る
- [ ] `design_check.py all` の ERROR が0件

## Tests

- 自動テストなし。手動の確認は Acceptance criteria に書いた
