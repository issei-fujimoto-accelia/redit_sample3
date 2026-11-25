---
created_at: 2026-11-25
status: created
type: feature
plan: [W-12]
requirements: [FR-M-1, FR-M-2, FR-M-3, FR-M-4, FR-M-5, FR-M-6, FR-M-7, FR-M-8]
requires: human
---

# 020 モデレーション

元計画：[IMPLEMENTATION_PLAN.md W-12](../docs/D2/IMPLEMENTATION_PLAN.md#23-ai-の機能)

## Background

IMPLEMENTATION_PLAN の W-12 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [014-gateway-verify](014-gateway-verify.md)
- [016-api-posts-feed](016-api-posts-feed.md)
- [018-api-comments](018-api-comments.md)

## Scope

- 投稿とコメントの作成時の判定。`MODERATION_MODE` で同期方式と非同期方式を切り替える
- 拒否の理由の分類（SCR-3、SCR-4 の文言）
- 非同期方式は `waitUntil` で判定する（ADR-6）

## Out of scope

- 画面の表示（029、030、031、032、033）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 人：本物のモデレーションのモデルを1回呼び、応答の形を確かめる（課金される）

## Acceptance criteria

- [ ] AC-11：同期方式で不適切な投稿を作ると、投稿は保存されず、拒否の理由が表示される
- [ ] AC-12：非同期方式で不適切な投稿を作ると、投稿は一度公開され、判定の後に非表示になる
- [ ] モデルの応答の形の確認を `docs/work/verify/` に記録した
- [ ] `npm test` が通る

## Tests

- FR-M-1：投稿とコメントの作成時に、システムはタイトルと本文をモデレーションで判定する
- FR-M-2：システムは、環境変数で同期方式と非同期方式を切り替える
- FR-M-3：同期方式のとき、システムは判定が済んでから投稿とコメントを保存する
- FR-M-4：同期方式で不適切と判定したとき、システムは投稿とコメントを保存しない
- FR-M-5：同期方式で不適切と判定したとき、システムは利用者に拒否の理由を表示する
- FR-M-6：非同期方式のとき、システムは投稿とコメントを未判定で保存して公開し、その後に判定する
- FR-M-7：非同期方式で不適切と判定したとき、システムは投稿とコメントを非表示にする
- FR-M-8：判定に失敗したとき、システムは投稿とコメントを受け付け、未判定の印を付ける
