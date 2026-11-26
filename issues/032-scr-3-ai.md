---
created_at: 2026-11-25
status: created
type: feature
plan: [W-23]
requirements: [FR-S-1, FR-S-2, FR-A-6, FR-A-9, FR-M-5, FR-A-1, FR-A-8]
ui: [UI-39, UI-40, UI-41, UI-42, UI-43]
refs: [SCR-3, CMP-11, CMP-12, CMP-14, CMP-15, FLW-6]
requires: agent
---

# 032 SCR-3 の AI の部分

元計画：[IMPLEMENTATION_PLAN.md W-23](../docs/D2/IMPLEMENTATION_PLAN.md#25-画面)

## Background

IMPLEMENTATION_PLAN の W-23 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [031-scr-3-post](031-scr-3-post.md)
- [020-ai-moderation](020-ai-moderation.md)
- [022-ai-summary](022-ai-summary.md)
- [023-ai-comment](023-ai-comment.md)

## Scope

- 要約、AI コメント、モデレーションの表示の領域と状態

## Out of scope

- ほかの画面

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 手動の確認は、エージェントが固定データを撮影し `ui_diff.py` で照合して、結果をユーザーに見せる

- 031 で、要約（summary-loading、no-summary、summary-failed）、ai-requested、moderation-rejected の表示と固定データを作った。032 は、実際の AI（要約、AI コメント、モデレーション）で表示を確かめ、足りない点を直す

## Acceptance criteria

- [ ] `screens/SCR-3.md` の各状態を、固定データ（`?state=`）で表示できる
- [ ] モックと同じ要素に `data-ui` を付けている
- [ ] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [ ] design-review self-check で SCR-3 が合格する
- [ ] `npm test` が通る
- [ ] `design_check.py all` の ERROR が0件

## Tests

- FR-S-1：コメントが5件以上の投稿を表示したとき、システムは要約を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-S-2：要約の作成に失敗したとき、システムは要約の欄を表示しない（手動。固定データと API の両方で表示を確かめる）
- FR-A-6：システムは AI コメントを、利用者のコメントと区別して表示する（手動。固定データと API の両方で表示を確かめる）
- FR-A-9：AI コメントの作成を始めたとき、システムは画面を開き直すまで作成中であることを表示する（手動。固定データと API の両方で表示を確かめる）
- FR-M-5：同期方式で不適切と判定したとき、システムは利用者に拒否の理由を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-A-1：「@ai」を含むコメントを保存したとき、システムはそのコメントへの返信として AI コメントを作成する（手動。固定データと API の両方で表示を確かめる）
- FR-A-8：AI コメントに投票したとき、システムはその投票をゲートウェイのログに評価として記録する（手動。固定データと API の両方で表示を確かめる）
