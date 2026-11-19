# ADR-7：AI コメントはルートで振り分け、使えなければアプリで振り分ける

対象：FR-A-4, FR-A-5
状態：採用（2026-11-19）。ルートで Workers AI のモデルを指定できるかは未検証（OV-41）

## Context

- AI コメントでは、Dynamic Routing の振り分けを確かめたい（C-16）。
- ルートの Model ノードに Workers AI のモデルを指定できるかは、公式の文書で確かめられなかった。

## Decision

- `MODEL_AI_COMMENT` に `dynamic/board-reply` を設定し、ルートで2つのモデルに半分ずつ振り分ける。
- 振り分け先のモデルは、`getLog(logId)` の `model` で取り、D1 の AI コメントに保存する。
- ルートが使えなかったときは、`MODEL_AI_COMMENT` に `split:<モデルA>,<モデルB>` を設定する。このとき `runAI` が乱数で振り分ける。

## Alternatives

| 案 | 採らない理由 |
|---|---|
| アプリでの振り分けだけにする | Dynamic Routing を確かめるという目的（C-16）を果たせない |

## Rationale

- 検証の結果がどちらでも、AI コメントの機能とモデルの比較（AC-8）は成り立つ。

## Consequences

- ルートは OpenAI chat completions の形式だけを受け付ける。AI コメントの入力はこの形式にする。
- ルートの定義はゲートウェイごとに要る。`board-dev` と `board-prod` に同じルートを作る。
