---
created_at: 2026-11-25
status: done
type: feature
plan: [W-4]
requirements: [NFR-1, NFR-2, NFR-3]
requires: agent
---

# 012 web の Worker（認証、転送、配信）

元計画：[IMPLEMENTATION_PLAN.md W-4](../docs/D2/IMPLEMENTATION_PLAN.md#21-基盤)

## Background

IMPLEMENTATION_PLAN の W-4 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [009-repo-setup](009-repo-setup.md)

## Scope

- Access の JWT の検証と `X-Board-User` の付与（ADR-3）
- `STAGE=local` のときだけ `DEV_USER_EMAIL` を使う
- `/api/*` を Service Binding で api に渡す（ADR-1）
- Vite と `@cloudflare/vite-plugin` で SPA を配信する（`run_worker_first: ["/api/*"]`）

## Out of scope

- SPA の画面（028 以降）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- JWT の検証は Access の公開鍵を使う。テストでは鍵を差し替える

## Acceptance criteria

- [x] `apps/web/test/auth.test.ts` と `proxy.test.ts` が通る
- [x] `vite build` が通る
- [x] `npm test` が通る

## Tests

- NFR-1：フロントエンドとバックエンドは、別の Worker で動く
- NFR-2：フロントエンドは、Vite でビルドした SPA を Hono の Worker で配信する
- NFR-3：システムは、Cloudflare Access で認証された利用者にだけ画面と API を提供する

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| adr/ADR-3-auth.md Consequences | Worker が検証するのは `/api/*` だけで、静的ファイルは Access だけで守る | 反映済み |
| API_SPEC.md 1.2節 | `forbidden` の条件に、web の Worker での JWT の検証の失敗を足す | 反映済み |

## 実装メモ

- JWT の検証は `jose` の `jwtVerify`（署名、`aud`、`iss`、期限）。鍵は `https://<チーム>/cdn-cgi/access/certs` から取り、チームごとにキャッシュする。
- `ACCESS_TEAM_DOMAIN` は `https://` の有無のどちらでも受け付ける。
- 検証の設定（`ACCESS_TEAM_DOMAIN`、`ACCESS_AUD`）が空なら、すべて 403 にする。
- `createApp(getJwks)` で鍵の取得を差し替えられる。テストはローカルの鍵で署名した JWT を使う。
- web の Worker の型は `Cloudflare.Env` を使わず、`src/worker.ts` の `Env` に書いた（`DEV_USER_EMAIL` は `.dev.vars` だけにあるため）。
- SPA は `hono/jsx/dom` の最小の入口だけ置いた（画面は 028 以降）。`npm run dev -w @board/web` は `CLOUDFLARE_ENV=dev` で動かす。
- テスト：`apps/web/test/auth.test.ts`（NFR-3 の12件）、`apps/web/test/proxy.test.ts`（NFR-1 の2件）、`CLOUDFLARE_ENV=dev vite build`（NFR-2）
- レビュー：`docs/work/reviews/2026-11-25-issue-012.md`
