---
created_at: 2026-11-25
status: created
type: feature
plan: [W-25]
requirements: [FR-C-3, FR-C-4, FR-C-8, FR-C-10]
refs: [SCR-5, CMP-5, CMP-11, CMP-12, FLW-5]
requires: agent
---

# 034 SCR-5 コミュニティを探す

元計画：[IMPLEMENTATION_PLAN.md W-25](../docs/D2/IMPLEMENTATION_PLAN.md#25-画面)

## Background

IMPLEMENTATION_PLAN の W-25 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [028-spa-shell](028-spa-shell.md)
- [015-api-communities](015-api-communities.md)

## Scope

- SCR-5 の領域と状態

## Out of scope

- ほかの画面

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 手動の確認は、エージェントが固定データを撮影し `ui_diff.py` で照合して、結果をユーザーに見せる

## Acceptance criteria

- [ ] `screens/SCR-5.md` の各状態を、固定データ（`?state=`）で表示できる
- [ ] モックと同じ要素に `data-ui` を付けている
- [ ] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [ ] design-review self-check で SCR-5 が合格する
- [ ] `npm test` が通る
- [ ] `design_check.py all` の ERROR が0件

## Tests

- FR-C-3：利用者はコミュニティの一覧を表示できる（手動。固定データと API の両方で表示を確かめる）
- FR-C-4：利用者はコミュニティに参加できる（手動。固定データと API の両方で表示を確かめる）
- FR-C-8：システムはコミュニティの参加者数を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-C-10：システムはコミュニティの一覧を、参加者の多い順に表示する（手動。固定データと API の両方で表示を確かめる）
