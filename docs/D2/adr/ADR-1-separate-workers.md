# ADR-1：web と api を別の Worker にし、Service Binding でつなぐ

対象：NFR-1, NFR-3
状態：採用（2026-11-19）

## Context

- フロントエンドとバックエンドを別の Worker にすることは決まっている（OV-44）。
- 分ける理由は2つある。フロントエンドだけを本番にリリースできるようにする。API は認証済みの利用者にだけ公開する。
- 2つの Worker のつなぎ方と、api の Worker を外部に公開するかが残っている。

## Decision

- web の Worker が `/api/*` を受け、Service Binding で api の Worker に渡す。
- api の Worker は公開 URL を持たない（`workers_dev: false`、`preview_urls: false`、ルートなし）。

## Alternatives

| 案 | 採らない理由 |
|---|---|
| api を公開 URL で配信し、SPA から直接呼ぶ | CORS と、api 側の Access の設定が別に要る。AI を呼ぶ API を外から直接叩ける |
| 1つの Worker にまとめる | OV-44 に反する |

## Rationale

- web と api を別々にデプロイし、別々に戻せる。フロントエンドの修正で API のコードを入れ替えない。
- web の Worker は D1 と AI のバインディングを持たない。画面の修正が、データと AI の呼び出しに触れない。
- 利用者から届くのは web の Worker だけになり、認証の確認を1か所にできる（ADR-3）。
- api は公開 URL を持たないため、Access の設定に漏れがあっても直接は呼べない。
- 画面と API が同じオリジンになり、CORS が要らない。

## Consequences

- ローカル開発で2つの Worker を同時に動かす必要がある（ARCHITECTURE.md 11節）。
- api の Worker は、web の Worker が渡す利用者の情報を信用する。
- 新旧の SPA が同時に動きうる。API の変更は後方互換にし、api を web より先にデプロイする。
- 互換を壊す変更は、新しいパスを足してから古いパスを消す。
