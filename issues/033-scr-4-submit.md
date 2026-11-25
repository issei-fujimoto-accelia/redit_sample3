---
created_at: 2026-11-25
status: created
type: feature
plan: [W-24]
requirements: [FR-P-1, FR-P-2, FR-T-1, FR-T-2, FR-T-3, FR-M-5]
ui: [UI-20, UI-42, UI-43, UI-47]
refs: [SCR-4, CMP-1, CMP-11, CMP-12, CMP-13, CMP-15, FLW-4]
requires: agent
---

# 033 SCR-4 投稿の作成

元計画：[IMPLEMENTATION_PLAN.md W-24](../docs/D2/IMPLEMENTATION_PLAN.md#25-画面)

## Background

IMPLEMENTATION_PLAN の W-24 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [028-spa-shell](028-spa-shell.md)
- [020-ai-moderation](020-ai-moderation.md)
- [021-ai-title](021-ai-title.md)

## Scope

- タイトル提案、下書き、投稿先の選択を含む全領域と状態

## Out of scope

- ほかの画面

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 手動の確認は、エージェントが固定データを撮影し `ui_diff.py` で照合して、結果をユーザーに見せる

## Acceptance criteria

- [ ] `screens/SCR-4.md` の各状態を、固定データ（`?state=`）で表示できる
- [ ] モックと同じ要素に `data-ui` を付けている
- [ ] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [ ] design-review self-check で SCR-4 が合格する
- [ ] `npm test` が通る
- [ ] `design_check.py all` の ERROR が0件

## Tests

- FR-P-1：利用者はコミュニティに、タイトルと本文を持つ投稿を作成できる（手動。固定データと API の両方で表示を確かめる）
- FR-P-2：利用者は参加していないコミュニティにも投稿を作成できる（手動。固定データと API の両方で表示を確かめる）
- FR-T-1：投稿の作成中に利用者が求めたとき、システムは本文からタイトルの案を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-T-2：利用者はタイトルの案を採用するか、無視できる（手動。固定データと API の両方で表示を確かめる）
- FR-T-3：本文が空のとき、利用者はタイトル提案を求められない（手動。固定データと API の両方で表示を確かめる）
- FR-M-5：同期方式で不適切と判定したとき、システムは利用者に拒否の理由を表示する（手動。固定データと API の両方で表示を確かめる）
