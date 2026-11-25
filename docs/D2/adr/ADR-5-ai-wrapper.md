# ADR-5：AI の呼び出しを1つのモジュールに集める

対象：NFR-4, NFR-5, NFR-8, NFR-10, NFR-11, NFR-12
状態：採用（2026-11-19）

## Context

- 4つの機能が AI を呼ぶ。どれもゲートウェイ ID、メタデータ、キャッシュ、モデルの指定が要る。
- 指定の漏れがあると、ログの集計（AC-3、AC-4）が正しくならない。

## Decision

- api の Worker の `ai` モジュールの `runAI(feature, input, options)` だけが `env.AI.run` を呼ぶ。
- `runAI` は、機能名からモデルの環境変数とキャッシュ方針を引く。
- `runAI` は、メタデータ（機能名、実行区分、対象の ID）を必ず付ける。
- `runAI` は、`await` の直後に `aiGatewayLogId` を読み、結果と一緒に返す。
- `runAI` は、失敗を例外ではなく `{ ok: false, reason }` で返す。

- ゲートウェイのログの読み書き（`getLog`、`patchLog`）は、`ai` モジュールの中の別の関数で行う。`env.AI` を使うのは `ai` モジュールだけとする。

## Alternatives

| 案 | 採らない理由 |
|---|---|
| 各機能で `env.AI.run` を直接呼ぶ | 指定の漏れと書き方のずれが起きる |
| AI SDK の `createAI` を使う | 呼び出しの中身を学ぶサンプルでは、薄いラッパーのほうが見通しがよい |

## Rationale

- ログの集計に必要な指定を1か所で保証できる。
- 失敗を値で返すと、呼び出し側が AI だけを止める処理を書き漏らしにくい（NFR-12）。

## Consequences

- `aiGatewayLogId` は直前の1件だけを持つ。1つのリクエストで AI を並列に呼ばない。
- 並列に呼んでも取り違えないかは、検証で確かめる（ARCHITECTURE.md 12節）。
