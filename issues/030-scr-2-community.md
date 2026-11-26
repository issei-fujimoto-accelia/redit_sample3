---
created_at: 2026-11-25
status: created
type: feature
plan: [W-21]
requirements: [FR-C-4, FR-C-5, FR-C-6, FR-C-8, FR-C-9, FR-R-2, FR-R-4, FR-V-1, FR-M-8]
ui: [UI-44, UI-46]
refs: [SCR-2, CMP-3, CMP-5, CMP-6, CMP-11, CMP-12, CMP-16, FLW-5, FLW-7]
requires: agent
---

# 030 SCR-2 コミュニティ

元計画：[IMPLEMENTATION_PLAN.md W-21](../docs/D2/IMPLEMENTATION_PLAN.md#25-画面)

## Background

IMPLEMENTATION_PLAN の W-21 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [028-spa-shell](028-spa-shell.md)
- [017-api-reads](017-api-reads.md)
- [019-api-votes](019-api-votes.md)
- [020-ai-moderation](020-ai-moderation.md)

## Scope

- SCR-2 の領域と状態

## Out of scope

- ほかの画面

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 手動の確認は、エージェントが固定データを撮影し `ui_diff.py` で照合して、結果をユーザーに見せる

- 一覧は `lib/postList.ts`（usePostList、useEndOfList）と `PostCards` を使う。続きの自動の読み込み（loading-more、more-error）を SCR-2.md とモックに足す（029 の判断）

## Acceptance criteria

- [ ] `screens/SCR-2.md` の各状態を、固定データ（`?state=`）で表示できる
- [ ] モックと同じ要素に `data-ui` を付けている
- [ ] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [ ] design-review self-check で SCR-2 が合格する
- [ ] `npm test` が通る
- [ ] `design_check.py all` の ERROR が0件

## Tests

- FR-C-4：利用者はコミュニティに参加できる（手動。固定データと API の両方で表示を確かめる）
- FR-C-5：利用者は参加中のコミュニティから退会できる（手動。固定データと API の両方で表示を確かめる）
- FR-C-6：利用者はコミュニティの投稿を新着順と人気順で表示できる（手動。固定データと API の両方で表示を確かめる）
- FR-C-8：システムはコミュニティの参加者数を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-C-9：システムはコミュニティの今日の投稿数を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-R-2：システムは一覧で、未読の投稿に新着の印を付ける（手動。固定データと API の両方で表示を確かめる）
- FR-R-4：システムは一覧の投稿に、新着コメントの数を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-V-1：利用者は投稿とコメントに、上向きか下向きの投票ができる（手動。固定データと API の両方で表示を確かめる）
- FR-M-8：判定に失敗したとき、システムは投稿とコメントを受け付け、未判定の印を付ける（手動。固定データと API の両方で表示を確かめる）
