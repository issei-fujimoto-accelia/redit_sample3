---
created_at: 2026-11-25
status: done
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

- 実装メモ（2026-11-27）：`screens/CreateCommunity.tsx`。仮の画面（placeholders.tsx）を `NotFound.tsx` に置き換えた（全画面を実装した）
- 照合は全画面（SCR-1〜6）で差0件、SCR-6 の7状態を画素で比べて差0。API を差し替えた画面で、文字数の境界、同名（前後の空白も同名と扱う、名前の欄へ戻る）、失敗、成功後の SCR-2 への遷移を確かめた
- レビューは [2026-11-27-issue-035.md](../docs/work/reviews/2026-11-27-issue-035.md)、self-check は [rounds/06](../docs/work/design/rounds/06/review.md)

## Acceptance criteria

- [x] `screens/SCR-6.md` の各状態を、固定データ（`?state=`）で表示できる
- [x] モックと同じ要素に `data-ui` を付けている
- [x] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [x] design-review self-check で SCR-6 が合格する（不合格。これまでと同じ判断で客観的な不具合だけ直して完了）
- [x] `npm test` が通る
- [x] `design_check.py all` の ERROR が0件

## Tests

- FR-C-1：利用者はコミュニティを作成できる（手動。固定データと API の両方で表示を確かめる）
- FR-C-7：システムは、既にある名前のコミュニティの作成を受け付けない（手動。固定データと API の両方で表示を確かめる）
