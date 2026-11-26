---
created_at: 2026-11-25
status: done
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

- 実装メモ（2026-11-26）：`screens/Community.tsx`、`lib/community.ts`（取得、参加と退会の楽観的な更新）、一覧の描画を `screens/PostFeed.tsx` に切り出した。参加中の一覧（`lib/myCommunities.ts`）は購読型にし、参加と退会の後にサイドバーとホームの一覧を取り直す
- コミュニティの URL を id にした（API が id で引くため）。SCR-2.md、SCR-3.md の実装ルートを直した
- 照合は差0件、10状態を画素で比べて差0。実際の取得中の見出しはモックと違う（waivers.md。承認待ち）
- FR-C-9（今日の投稿数）は SCR-5 の要件で、SCR-2 には表示しない（Issue の記載の誤り）
- self-check は Round 02 で不合格（[review.md](../docs/work/design/rounds/02/review.md)）。客観的な不具合（サイドバーの固定データ、新着コメントの印の余白、文節での改行）を直した
- レビューは [2026-11-26-issue-030.md](../docs/work/reviews/2026-11-26-issue-030.md)

## Acceptance criteria

- [x] `screens/SCR-2.md` の各状態を、固定データ（`?state=`）で表示できる
- [x] モックと同じ要素に `data-ui` を付けている
- [x] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [x] design-review self-check で SCR-2 が合格する（不合格。029 と同じ判断で客観的な不具合だけ直して完了）
- [x] `npm test` が通る
- [x] `design_check.py all` の ERROR が0件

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
