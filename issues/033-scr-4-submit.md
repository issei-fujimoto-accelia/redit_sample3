---
created_at: 2026-11-25
status: done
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

- 実装メモ（2026-11-27）：`screens/Submit.tsx`、下書きと投稿先の並び（`lib/submit.ts`、単体テスト）。下書きはこの端末のブラウザ（localStorage）に保つ。閉じるは来た画面へ戻る（data-back）
- モックの修正：タイトルの案を1件に（API は1件を返す）。投稿先の読み込み中、失敗、0件の案内
- 照合は差0件。API を差し替えた画面で、投稿先の並び、提案と採用、下書きの復元と破棄、拒否、失敗、投稿後の遷移と下書きの消去、SCR-2 から開いたときの投稿先、一覧にない投稿先を確かめた
- 本物の AI（タイトルの提案、モデレーション）での確認は、036 のデプロイ後の確認でまとめて行う
- レビューは [2026-11-27-issue-033.md](../docs/work/reviews/2026-11-27-issue-033.md)、self-check は [rounds/04](../docs/work/design/rounds/04/review.md)

## Acceptance criteria

- [x] `screens/SCR-4.md` の各状態を、固定データ（`?state=`）で表示できる
- [x] モックと同じ要素に `data-ui` を付けている
- [x] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [x] design-review self-check で SCR-4 が合格する（不合格。これまでと同じ判断で客観的な不具合だけ直して完了）
- [x] `npm test` が通る
- [x] `design_check.py all` の ERROR が0件

## Tests

- FR-P-1：利用者はコミュニティに、タイトルと本文を持つ投稿を作成できる（手動。固定データと API の両方で表示を確かめる）
- FR-P-2：利用者は参加していないコミュニティにも投稿を作成できる（手動。固定データと API の両方で表示を確かめる）
- FR-T-1：投稿の作成中に利用者が求めたとき、システムは本文からタイトルの案を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-T-2：利用者はタイトルの案を採用するか、無視できる（手動。固定データと API の両方で表示を確かめる）
- FR-T-3：本文が空のとき、利用者はタイトル提案を求められない（手動。固定データと API の両方で表示を確かめる）
- FR-M-5：同期方式で不適切と判定したとき、システムは利用者に拒否の理由を表示する（手動。固定データと API の両方で表示を確かめる）
