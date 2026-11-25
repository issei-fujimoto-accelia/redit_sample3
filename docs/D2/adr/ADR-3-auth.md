# ADR-3：web の Worker で Access の JWT を検証し、利用者を api に渡す

対象：NFR-3
状態：採用（2026-11-19）

## Context

- 利用者は Cloudflare Access で識別する（OV-46）。
- Access は web の Worker の前に置く。api の Worker は公開しない（ADR-1）。

## Decision

- web の Worker は、`Cf-Access-Jwt-Assertion` の JWT を、チームの公開鍵と AUD で検証する。
- 検証に通ったら、メールアドレスを `X-Board-User` ヘッダーで api の Worker に渡す。
- 検証に失敗したら、web の Worker は 403 を返す。
- ローカル開発（`STAGE=local`）だけ、検証の代わりに `DEV_USER_EMAIL` を使う。

## Alternatives

| 案 | 採らない理由 |
|---|---|
| `Cf-Access-Authenticated-User-Email` をそのまま信用する | Access を通らない経路（設定漏れ）でヘッダーを偽装される |
| api の Worker でも JWT を検証する | api は公開しないため、二重の検証の効果が小さい |

## Rationale

- 検証を1か所にまとめつつ、Access の設定漏れにも備えられる。

## Consequences

- web の Worker に `ACCESS_TEAM_DOMAIN` と `ACCESS_AUD` の設定が要る。
- 利用者の ID はメールアドレスとする。表示名はメールアドレスの `@` より前を使う。
- web の Worker が検証するのは `/api/*` だけである。SPA の静的ファイルは Worker を通らず、Access だけで守る。静的ファイルに利用者のデータは含まない。
