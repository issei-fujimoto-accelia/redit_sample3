---
created_at: 2026-11-25
status: done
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

- [x] ARCHITECTURE 12節の5の結果を記録した
- [x] モデルの応答の形の確認を `docs/work/verify/` に記録した
- [x] `npm test` が通る

## Tests

- FR-A-1：「@ai」を含むコメントを保存したとき、システムはそのコメントへの返信として AI コメントを作成する
- FR-A-3：システムは AI コメントを、元のコメントの保存後に作成する
- FR-A-4：システムは AI コメントを、ルートを通して生成する
- FR-A-5：システムは AI コメントを生成したモデルを記録する
- FR-A-7：生成に失敗したとき、システムは AI コメントを作成しない
- FR-A-9：AI コメントの作成を始めたとき、システムは画面を開き直すまで作成中であることを表示する

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| ARCHITECTURE.md 4.4節 | `getLog` の再試行と取れないときのモデル名。非同期方式では判定の後に AI コメントを作る | 反映済み |
| adr/ADR-5 | ログの読み書きも `ai` モジュールで行う | 反映済み |

## 実装メモ

- 「@ai」の検出は `mentionsAi`（大文字と小文字を区別しない。メールアドレスやドメインの一部は除く）。
- 応答の後（`waitUntil`）に `createAiComment`。入力は投稿のタイトルと本文、コメント（「@ai」を除く）。出力はコメントの上限（2,000字）に収める。空や失敗なら作らない。
- 使われたモデルは `getLog(logId)` で取る（1秒おきに3回まで）。取れなければ `dynamic/board-reply` を保存する。
- 非同期方式では、判定の後に AI コメントを作る（並列にしない）。不適切と判定したら作らない。この修正はレビューの後、024 のブランチで行った。
- テスト：`ai-comment.test.ts`（FR-A-1、FR-A-3、FR-A-4、FR-A-5、FR-A-7、FR-A-9 の10件）
- レビュー：`docs/work/reviews/2026-11-25-issue-023.md`
- 人の確認：`docs/work/verify/2026-11-25-ai-features.md`（2026-11-25、ユーザー）
