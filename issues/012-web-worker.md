---
created_at: 2026-11-25
status: created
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

- [ ] `apps/web/test/auth.test.ts` と `proxy.test.ts` が通る
- [ ] `vite build` が通る
- [ ] `npm test` が通る

## Tests

- NFR-1：フロントエンドとバックエンドは、別の Worker で動く
- NFR-2：フロントエンドは、Vite でビルドした SPA を Hono の Worker で配信する
- NFR-3：システムは、Cloudflare Access で認証された利用者にだけ画面と API を提供する
