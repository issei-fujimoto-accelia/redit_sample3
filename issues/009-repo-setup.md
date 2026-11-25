---
created_at: 2026-11-25
status: created
type: feature
plan: [W-1]
requirements: [NFR-1, NFR-6, NFR-13]
requires: agent
---

# 009 リポジトリの骨組みと env ごとの設定

元計画：[IMPLEMENTATION_PLAN.md W-1](../docs/D2/IMPLEMENTATION_PLAN.md#21-基盤)

## Background

IMPLEMENTATION_PLAN の W-1 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

なし

## Scope

- npm ワークスペース（`apps/web`、`apps/api`、`packages/shared`）と TypeScript の設定
- Vitest と Workers の Vitest 連携。ルートの `npm test` で全ワークスペースを動かす
- `apps/web` と `apps/api` の `wrangler.jsonc`。env `dev` と `production` ごとにバインディングと `vars` を書く（ARCHITECTURE 11.1節、11.2節）
- `.dev.vars.example` を置く（値は書かない）

## Out of scope

- D1 のテーブル（010）
- Worker のルート（011、012）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- Workers の Vitest 連携のパッケージと版を、開始時に公式の文書で確かめて決め、TEST_STRATEGY 8節を更新する
- `.dev.vars` はコミットしない

## Acceptance criteria

- [ ] `apps/api/test/config.test.ts` が env ごとの設定を確かめる
- [ ] `npm test` が通る

## Tests

- NFR-6：本番と開発は、別の Worker、D1、ゲートウェイを使う
- NFR-13：システムは、サードパーティのモデルを呼ばない
