---
created_at: 2026-11-25
status: created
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

- [ ] AC-14：同じ向きの投票を2回押すと、スコアが元の値に戻る
- [ ] `votes.test.ts` が通る
- [ ] `npm test` が通る

## Tests

- FR-V-1：利用者は投稿とコメントに、上向きか下向きの投票ができる
- FR-V-2：利用者は1つの投稿かコメントに、1票だけ投票できる
- FR-V-3：同じ向きを押し直したとき、システムは投票を取り消す
- FR-V-4：逆の向きを押したとき、システムは投票の向きを切り替える
- FR-V-5：システムは投稿とコメントにスコアを表示する
