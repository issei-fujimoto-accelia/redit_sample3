---
created_at: 2026-11-25
status: created
type: feature
plan: [W-5]
requirements: [NFR-4, NFR-5, NFR-8, NFR-10, NFR-11, NFR-12]
requires: agent
---

# 013 ai モジュール（runAI）

元計画：[IMPLEMENTATION_PLAN.md W-5](../docs/D2/IMPLEMENTATION_PLAN.md#21-基盤)

## Background

IMPLEMENTATION_PLAN の W-5 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [009-repo-setup](009-repo-setup.md)

## Scope

- `apps/api/src/ai/` の `runAI`（ADR-5）
- `gateway` の `id`、`metadata`（ARCHITECTURE 7.2節）、`cacheKey`、`cacheTtl`、`skipCache`
- 機能名ごとのモデルの環境変数（7.1節）
- 応答の文字列への正規化と、失敗の `{ ok: false, reason }`
- AI の差し替えの実装（TEST_STRATEGY 3節）

## Out of scope

- 各機能のプロンプト（020、021、022、023）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- `env.AI.run` を `runAI` の外で呼ばない

## Acceptance criteria

- [ ] `apps/api/test/ai.test.ts` が通る
- [ ] `npm test` が通る

## Tests

- NFR-4：システムは、Workers AI を AI バインディングで呼ぶ
- NFR-5：システムは、すべての AI の呼び出しをゲートウェイ経由にする
- NFR-8：AI の機能ごとのモデルは、環境変数で変更できる
- NFR-10：システムは、AI の呼び出しごとに機能名と実行区分をメタデータとしてログに付ける
- NFR-11：コメント数が同じ間、システムは要約をゲートウェイのキャッシュから返す
