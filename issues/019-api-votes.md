---
created_at: 2026-11-25
status: done
type: feature
plan: [W-11]
requirements: [FR-V-1, FR-V-2, FR-V-3, FR-V-4, FR-V-5]
requires: agent
---

# 019 投票の API

元計画：[IMPLEMENTATION_PLAN.md W-11](../docs/D2/IMPLEMENTATION_PLAN.md#22-api)

## Background

IMPLEMENTATION_PLAN の W-11 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [016-api-posts-feed](016-api-posts-feed.md)
- [018-api-comments](018-api-comments.md)

## Scope

- `POST /api/votes`（投稿とコメント。投票、取り消し、切り替え）

## Out of scope

- AI コメントの評価の記録（024）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。

## Acceptance criteria

- [x] AC-14：同じ向きの投票を2回押すと、スコアが元の値に戻る
- [x] `votes.test.ts` が通る
- [x] `npm test` が通る

## Tests

- FR-V-1：利用者は投稿とコメントに、上向きか下向きの投票ができる
- FR-V-2：利用者は1つの投稿かコメントに、1票だけ投票できる
- FR-V-3：同じ向きを押し直したとき、システムは投票を取り消す
- FR-V-4：逆の向きを押したとき、システムは投票の向きを切り替える
- FR-V-5：システムは投稿とコメントにスコアを表示する

## 実装メモ

- 現在の投票と押した向きから、投票（なし→その向き）、取り消し（同じ向き）、切り替え（逆の向き）を決める。
- 投票の保存とスコアの更新を1回の batch にする。スコアは votes の合計で数え直すため、同時の投票でもずれない。
- 既知の制約：同じ利用者が同じ向きを同時に2回送ると、どちらも「投票なし」と判定し、取り消しにならないことがある。スコアは合計で求めるのでずれない。画面は押すたびに表示を変えるため（UI-18）、通常の操作では起きにくい。
- 対象は表示されるものに限る（コメントは投稿も表示されること）。ほかは 404。
- AI コメントへの投票の評価の記録（FR-A-8）は 024 で足す。
- テスト：`votes.test.ts`（FR-V、AC-14 の8件）
- レビュー：`docs/work/reviews/2026-11-25-issue-019.md`
