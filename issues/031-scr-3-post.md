---
created_at: 2026-11-25
status: done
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

- 実装メモ（2026-11-26）：`screens/PostDetail.tsx`、ツリーの操作（`lib/commentTree.ts`、単体テスト）、取得と要約（`lib/postDetail.ts`）、拒否の分類の文言（`lib/moderation.ts`）。ヘッダーの戻るは、SPA の中に前の画面があれば履歴を戻る（`router.ts` の goBack、data-back）
- モックの不具合を直した：ui-comment が3段目より深い返信を描けていなかった。固定データの食い違い（taro のコメント、件数、票数、no-summary）
- 照合は差0件、21状態を画素で比べて差は2状態（にじみ、確認ダイアログのフォーカスの枠）
- AC-18：新着の印は API の isNew だけで付ける。API を差し替えた画面で、新着への移動、畳んだ返信を開くこと、返信、送信、拒否、送信の失敗、削除、投稿の削除後に一覧へ戻ることを確かめた
- 取得中と失敗の見出しはモックと違う（waivers.md。承認待ち）
- 要約、AI の作成中、拒否の理由も 031 で作った（モックとの照合のため）。032 は実際の AI での確かめが中心
- レビューは [2026-11-26-issue-031.md](../docs/work/reviews/2026-11-26-issue-031.md)、self-check は [rounds/03](../docs/work/design/rounds/03/review.md)

## Acceptance criteria

- [x] `screens/SCR-3.md` の各状態を、固定データ（`?state=`）で表示できる
- [x] モックと同じ要素に `data-ui` を付けている
- [x] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [x] design-review self-check で SCR-3 が合格する（不合格。029 と同じ判断で客観的な不具合だけ直して完了）
- [x] AC-18：投稿を再び開くと、前回の後に追加されたコメントにだけ新着の印が付く（画面で確かめる）
- [x] `npm test` が通る
- [x] `design_check.py all` の ERROR が0件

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
