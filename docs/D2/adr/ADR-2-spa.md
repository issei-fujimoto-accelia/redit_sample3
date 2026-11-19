# ADR-2：SPA を hono/jsx/dom と Vite で作り、Hono RPC で API を呼ぶ

対象：NFR-2
状態：採用（2026-11-19）

## Context

- フロントエンドは、Vite でビルドする Hono の SPA にすることが決まっている（OV-45）。
- UI ライブラリと、API の型の共有方法が残っている。

## Decision

- 画面は `hono/jsx/dom` で作り、Vite でビルドする。
- ビルドと開発サーバーには `@cloudflare/vite-plugin` を使う。
- API は Hono RPC（`hc`）で呼び、api の Worker の型（`AppType`）を共有する。

## Alternatives

| 案 | 採らない理由 |
|---|---|
| React で SPA を作る | 「Hono の SPA」という指定から外れる。依存が増える |
| OpenAPI から型を生成する | 生成の手順が増える。Hono 同士なら RPC で型を共有できる |

## Rationale

- web と api の両方を Hono にそろえると、型と書き方が一貫する。
- 画面の規模が小さく、hono/jsx/dom の機能で足りる。

## Consequences

- 状態管理やルーティングは、小さな自作か軽いライブラリで補う。
- 型の共有のため、リポジトリをワークスペース構成にする（ARCHITECTURE.md 3節）。
