---
created_at: 2026-11-25
status: created
type: feature
plan: [W-26]
requirements: [FR-C-1, FR-C-7]
ui: [UI-47]
refs: [SCR-6, CMP-13, FLW-7]
requires: agent
---

# 035 SCR-6 コミュニティの作成

元計画：[IMPLEMENTATION_PLAN.md W-26](../docs/D2/IMPLEMENTATION_PLAN.md#25-画面)

## Background

IMPLEMENTATION_PLAN の W-26 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [028-spa-shell](028-spa-shell.md)
- [015-api-communities](015-api-communities.md)

## Scope

- SCR-6 の領域と状態

## Out of scope

- ほかの画面

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 手動の確認は、エージェントが固定データを撮影し `ui_diff.py` で照合して、結果をユーザーに見せる

## Acceptance criteria

- [ ] `screens/SCR-6.md` の各状態を、固定データ（`?state=`）で表示できる
- [ ] モックと同じ要素に `data-ui` を付けている
- [ ] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [ ] design-review self-check で SCR-6 が合格する
- [ ] `npm test` が通る
- [ ] `design_check.py all` の ERROR が0件

## Tests

- FR-C-1：利用者はコミュニティを作成できる（手動。固定データと API の両方で表示を確かめる）
- FR-C-7：システムは、既にある名前のコミュニティの作成を受け付けない（手動。固定データと API の両方で表示を確かめる）
