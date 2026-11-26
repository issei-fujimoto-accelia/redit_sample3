---
created_at: 2026-11-25
status: done
type: feature
plan: [W-19]
requirements: [FR-R-5]
ui: [UI-10, UI-11, UI-12, UI-16, UI-18, UI-21, UI-31]
refs: [CMP-7, CMP-8, CMP-9, CMP-10]
requires: agent
---

# 028 SPA の骨組み

元計画：[IMPLEMENTATION_PLAN.md W-19](../docs/D2/IMPLEMENTATION_PLAN.md#24-ui-の基盤)

## Background

IMPLEMENTATION_PLAN の W-19 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [027-ui-components-2](027-ui-components-2.md)
- [015-api-communities](015-api-communities.md)

## Scope

- 画面の切り替え（ルーターなし）、Hono RPC の呼び出し、レイアウト（ヘッダー、下部タブ、サイドバー）
- `?state=` の固定データの仕組み
- 楽観的な更新と失敗時の戻し、トースト

## Out of scope

- 各画面の中身

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- サイドバーの参加中のコミュニティと未読数は `GET /api/me/communities` を使う

- トーストと確認ダイアログの退出の動き（UI-32、CMP-10、CMP-17。duration-base、ease-in）は、表示を管理する仕組みで行う（027 からの持ち越し）

- 実装メモ（2026-11-26）：ルーター（`lib/router.ts`）、固定データ（`?state=`）、楽観的な更新、トースト、参加中のコミュニティの取得、レイアウト（`FeedLayout`、`PageLayout`）を置いた。各画面は仮置き。戻ったときのスクロールは、画面が中身を描いた後に `useScrollRestore` で戻す。レビューは [2026-11-26-issue-028.md](../docs/work/reviews/2026-11-26-issue-028.md)

## Acceptance criteria

- [x] 固定データで画面の枠を表示できる
- [x] `npm test` が通る
- [x] `design_check.py all` の ERROR が0件

## Tests

- FR-R-5：システムは参加中のコミュニティごとに、未読の投稿の数を表示する（手動。固定データと API の両方で表示を確かめる）
