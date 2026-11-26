---
created_at: 2026-11-25
status: created
type: feature
plan: [W-22]
requirements: [FR-P-3, FR-P-4, FR-K-1, FR-K-2, FR-K-4, FR-R-3, FR-R-6, FR-V-1, FR-P-5, FR-K-5, FR-K-6, FR-M-8]
ui: [UI-15, UI-17, UI-19, UI-44, UI-45, UI-47]
refs: [SCR-3, CMP-2, CMP-13, CMP-14, CMP-16, CMP-17, FLW-3, FLW-8]
requires: agent
---

# 031 SCR-3 投稿の詳細（AI 以外）

元計画：[IMPLEMENTATION_PLAN.md W-22](../docs/D2/IMPLEMENTATION_PLAN.md#25-画面)

## Background

IMPLEMENTATION_PLAN の W-22 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [028-spa-shell](028-spa-shell.md)
- [017-api-reads](017-api-reads.md)
- [019-api-votes](019-api-votes.md)
- [020-ai-moderation](020-ai-moderation.md)

## Scope

- 投稿、コメント、返信、投票、新着、削除の領域と状態

## Out of scope

- ほかの画面

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 手動の確認は、エージェントが固定データを撮影し `ui_diff.py` で照合して、結果をユーザーに見せる

- 投稿を読めたら `markPostRead(id)` を呼び、前回の一覧の新着の印を消す（AC-17。029 から）

## Acceptance criteria

- [ ] `screens/SCR-3.md` の各状態を、固定データ（`?state=`）で表示できる
- [ ] モックと同じ要素に `data-ui` を付けている
- [ ] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [ ] design-review self-check で SCR-3 が合格する
- [ ] AC-18：投稿を再び開くと、前回の後に追加されたコメントにだけ新着の印が付く（画面で確かめる）
- [ ] `npm test` が通る
- [ ] `design_check.py all` の ERROR が0件

## Tests

- FR-P-3：利用者は投稿とそのコメントを表示できる（手動。固定データと API の両方で表示を確かめる）
- FR-P-4：投稿の作成者は投稿を削除できる（手動。固定データと API の両方で表示を確かめる）
- FR-K-1：利用者は投稿にコメントを作成できる（手動。固定データと API の両方で表示を確かめる）
- FR-K-2：利用者はコメントに返信を作成できる（手動。固定データと API の両方で表示を確かめる）
- FR-K-4：コメントの作成者はコメントを削除できる（手動。固定データと API の両方で表示を確かめる）
- FR-R-3：システムは、利用者が前回その投稿を開いた後のコメントに新着の印を付ける（手動。固定データと API の両方で表示を確かめる）
- FR-R-6：利用者は投稿の詳細で、次の新着コメントへ移動できる（手動。固定データと API の両方で表示を確かめる）
- FR-V-1：利用者は投稿とコメントに、上向きか下向きの投票ができる（手動。固定データと API の両方で表示を確かめる）
- FR-P-5：投稿を削除したとき、システムはその投稿とコメントを表示しない（手動。固定データと API の両方で表示を確かめる）
- FR-K-5：返信があるコメントを削除したとき、システムは本文を伏せて返信を残す（手動。固定データと API の両方で表示を確かめる）
- FR-K-6：利用者は、どの深さのコメントにも返信を作成できる（手動。固定データと API の両方で表示を確かめる）
- FR-M-8：判定に失敗したとき、システムは投稿とコメントを受け付け、未判定の印を付ける（手動。固定データと API の両方で表示を確かめる）
