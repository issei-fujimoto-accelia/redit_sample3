---
created_at: 2026-11-25
status: done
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

- [x] `apps/api/test/config.test.ts` が env ごとの設定を確かめる
- [x] `npm test` が通る

## Tests

- NFR-1：フロントエンドとバックエンドは、別の Worker で動く
- NFR-6：本番と開発は、別の Worker、D1、ゲートウェイを使う
- NFR-13：システムは、サードパーティのモデルを呼ばない

## 実装メモ

- Workers の Vitest 連携は `@cloudflare/vitest-plugin` 1.9（`@cloudflare/vitest-pool-workers` は改名されて更新が止まった）。Vitest 5、TypeScript 7。
- AI バインディングはローカルでもリモートに接続するため、テストの project で `remoteBindings: false` にした。これがないと API トークンを求めて起動しない。
- workerd の project は、一時的なテストで起動し、env `dev` の `APP_ENV`、`DB`、`AI` を読めることを確かめた（テストは残していない。010 以降で実際のテストが入る）。
- U と I は Vitest の projects で分けた。Node で動かすのは `config.test.ts` と `ai.test.ts`。
- 型は `wrangler types --env dev` で生成する（`worker-configuration.d.ts`、コミットしない）。`npm run typecheck` で生成と検査を行う。
- D1 の `database_id` と Access の値は仮の値。036 で置き換える。
- ルートの `wrangler.jsonc`（モックの配信）はそのまま残した。
- テスト：`apps/api/test/config.test.ts`（NFR-1、NFR-6、NFR-13 の8件）
- レビュー：`docs/work/reviews/2026-11-25-issue-009.md`
