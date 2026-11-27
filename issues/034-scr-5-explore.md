---
created_at: 2026-11-25
status: done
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

- 実装メモ（2026-11-27）：`screens/Explore.tsx`。参加と退会は SCR-2 と共通の `toggleMembership`（`lib/community.ts`）にまとめ、押した直後にサイドバーも変える。一覧は100件まで出す（SCR-5.md）
- 照合は差0件、6状態を画素で比べて差0。API を差し替えた画面で、2ページの読み込み、参加と退会、失敗の戻し、サイドバーの即時の更新、SCR-2 への遷移と戻りを確かめた
- レビューは [2026-11-27-issue-034.md](../docs/work/reviews/2026-11-27-issue-034.md)、self-check は [rounds/05](../docs/work/design/rounds/05/review.md)

## Acceptance criteria

- [x] `screens/SCR-5.md` の各状態を、固定データ（`?state=`）で表示できる
- [x] モックと同じ要素に `data-ui` を付けている
- [x] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [x] design-review self-check で SCR-5 が合格する（不合格。これまでと同じ判断で客観的な不具合だけ直して完了）
- [x] `npm test` が通る
- [x] `design_check.py all` の ERROR が0件

## Tests

- FR-C-3：利用者はコミュニティの一覧を表示できる（手動。固定データと API の両方で表示を確かめる）
- FR-C-4：利用者はコミュニティに参加できる（手動。固定データと API の両方で表示を確かめる）
- FR-C-8：システムはコミュニティの参加者数を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-C-10：システムはコミュニティの一覧を、参加者の多い順に表示する（手動。固定データと API の両方で表示を確かめる）
