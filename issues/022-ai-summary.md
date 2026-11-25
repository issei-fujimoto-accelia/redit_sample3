---
created_at: 2026-11-25
status: created
type: feature
plan: [W-14]
requirements: [FR-S-1, FR-S-2, NFR-11]
requires: human
---

# 022 要約の API

元計画：[IMPLEMENTATION_PLAN.md W-14](../docs/D2/IMPLEMENTATION_PLAN.md#23-ai-の機能)

## Background

IMPLEMENTATION_PLAN の W-14 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [014-gateway-verify](014-gateway-verify.md)
- [018-api-comments](018-api-comments.md)

## Scope

- `GET /api/posts/:id/summary`。キャッシュのキーは `summary:<投稿 ID>:<コメント数>`

## Out of scope

- 画面（032）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 人：本物のモデルを1回呼び、応答の形を確かめる（課金される）

## Acceptance criteria

- [ ] モデルの応答の形の確認を `docs/work/verify/` に記録した
- [ ] `npm test` が通る

## Tests

- FR-S-1：コメントが5件以上の投稿を表示したとき、システムは要約を表示する
- FR-S-2：要約の作成に失敗したとき、システムは要約の欄を表示しない
- NFR-11：コメント数が同じ間、システムは要約をゲートウェイのキャッシュから返す
