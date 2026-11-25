---
created_at: 2026-11-25
status: created
type: feature
plan: [W-16]
requirements: [FR-A-8, NFR-12]
requires: human
---

# 024 AI コメントの評価と AI の失敗の扱い

元計画：[IMPLEMENTATION_PLAN.md W-16](../docs/D2/IMPLEMENTATION_PLAN.md#23-ai-の機能)

## Background

IMPLEMENTATION_PLAN の W-16 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [019-api-votes](019-api-votes.md)
- [020-ai-moderation](020-ai-moderation.md)
- [021-ai-title](021-ai-title.md)
- [022-ai-summary](022-ai-summary.md)
- [023-ai-comment](023-ai-comment.md)

## Scope

- AI コメントへの投票で `patchLog` に評価を記録する（ADR-9）
- 全機能で AI の失敗を確かめる `ai-failure.test.ts`

## Out of scope

- 画面

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 人：連続して AI を呼び、ARCHITECTURE 12節の3（`aiGatewayLogId`）を確かめる

## Acceptance criteria

- [ ] AC-13：Workers AI を呼べない状態でも、投稿、コメント、投票ができる
- [ ] ARCHITECTURE 12節の3の結果を記録した
- [ ] `npm test` が通る

## Tests

- FR-A-8：AI コメントに投票したとき、システムはその投票をゲートウェイのログに評価として記録する
- NFR-12：AI の呼び出しが失敗しても、利用者は AI 以外の機能を使える
