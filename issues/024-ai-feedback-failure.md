---
created_at: 2026-11-25
status: done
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

- [x] AC-13：Workers AI を呼べない状態でも、投稿、コメント、投票ができる
- [x] ARCHITECTURE 12節の3の結果を記録した
- [x] `npm test` が通る

## Tests

- FR-A-8：AI コメントに投票したとき、システムはその投票をゲートウェイのログに評価として記録する
- NFR-12：AI の呼び出しが失敗しても、利用者は AI 以外の機能を使える

## 実装メモ

- AI コメントへの投票（取り消し以外）で、応答の後に `patchLog(ai_log_id, { feedback: 1 | -1 })`。失敗しても投票は成り立つ。
- `ai-failure.test.ts` で、AI の例外と 429、同期と非同期で、投稿、コメント、投票、要約、タイトル提案を確かめた。
- テストの道具の `withEnv` が、代入で共有の env のバインディングを書き換えていたので、`defineProperty` で定義するように直した。`scripts/gateway-check.ts` の同じ書き方も直した。
- テスト：`votes.test.ts`（FR-A-8 の3件）、`ai-failure.test.ts`（NFR-12、AC-13 の6件）
- レビュー：`docs/work/reviews/2026-11-25-issue-024.md`
- 人の確認：`docs/work/verify/2026-11-25-ai-features.md`（2026-11-25、ユーザー）
