---
created_at: 2026-11-25
status: created
type: feature
plan: [W-15]
requirements: [FR-A-1, FR-A-3, FR-A-4, FR-A-5, FR-A-7, FR-A-9]
requires: human
---

# 023 AI コメント

元計画：[IMPLEMENTATION_PLAN.md W-15](../docs/D2/IMPLEMENTATION_PLAN.md#23-ai-の機能)

## Background

IMPLEMENTATION_PLAN の W-15 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [014-gateway-verify](014-gateway-verify.md)
- [018-api-comments](018-api-comments.md)

## Scope

- 「@ai」の検出、応答の後の生成（`waitUntil`）、モデルとログ ID の記録、`aiRequested`
- モデルは `MODEL_AI_COMMENT`（既定は `dynamic/board-reply`）

## Out of scope

- 画面（032）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 人：本物のルートで AI コメントを数回作り、ARCHITECTURE 12節の5（waitUntil が打ち切られない）を確かめる

## Acceptance criteria

- [ ] ARCHITECTURE 12節の5の結果を記録した
- [ ] モデルの応答の形の確認を `docs/work/verify/` に記録した
- [ ] `npm test` が通る

## Tests

- FR-A-1：「@ai」を含むコメントを保存したとき、システムはそのコメントへの返信として AI コメントを作成する
- FR-A-3：システムは AI コメントを、元のコメントの保存後に作成する
- FR-A-4：システムは AI コメントを、ルートを通して生成する
- FR-A-5：システムは AI コメントを生成したモデルを記録する
- FR-A-7：生成に失敗したとき、システムは AI コメントを作成しない
- FR-A-9：AI コメントの作成を始めたとき、システムは画面を開き直すまで作成中であることを表示する
