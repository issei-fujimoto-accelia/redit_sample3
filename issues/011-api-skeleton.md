---
created_at: 2026-11-25
status: created
type: feature
plan: [W-3]
requirements: [NFR-3]
requires: agent
---

# 011 api の Worker の骨組み

元計画：[IMPLEMENTATION_PLAN.md W-3](../docs/D2/IMPLEMENTATION_PLAN.md#21-基盤)

## Background

IMPLEMENTATION_PLAN の W-3 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [009-repo-setup](009-repo-setup.md)

## Scope

- Hono のアプリ、`X-Board-User` の受け取り、エラーの形（API_SPEC 1.2節）
- `GET /api/me`
- `AppType` の公開と `packages/shared` からの再公開

## Out of scope

- 各リソースのルート

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- `X-Board-User` がない要求の扱いは API_SPEC 1.1節に従う

## Acceptance criteria

- [ ] `apps/api/test/me.test.ts` が通る
- [ ] `npm test` が通る

## Tests

- NFR-3：システムは、Cloudflare Access で認証された利用者にだけ画面と API を提供する
