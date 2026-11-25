# ADR-7：AI コメントはルートで振り分け、使えなければアプリで振り分ける

対象：FR-A-4, FR-A-5
状態：採用（2026-11-19）。2026-11-25 にルートの構成を Percentage から Rate Limit に変更。ルートで Workers AI のモデルを指定できるかは未検証（OV-41）

## Context

- AI コメントでは、Dynamic Routing の振り分けを確かめたい（C-16）。
- ルートの Model ノードに Workers AI のモデルを指定できるかは、公式の文書で確かめられなかった。
- Percentage ノード（割合での振り分け）は文書にあるが、2026-11-25 時点のダッシュボードでは設定できなかった。

## Decision

- `MODEL_AI_COMMENT` に `dynamic/board-reply` を設定し、ルートの Rate Limit ノードで2つのモデルに振り分ける。
- 上限の内側と、上限を超えた分で、別のモデルを使う。高いモデルの利用を上限で抑え、超えた分を別のモデルに回す。モデルは ARCHITECTURE 7.3節の表に従う。
- 振り分け先のモデルは、`getLog(logId)` の `model` で取り、D1 の AI コメントに保存する。
- ルートが使えなかったときは、`MODEL_AI_COMMENT` に `split:<モデルA>,<モデルB>` を設定する。このとき `runAI` が乱数で振り分ける。

## Alternatives

| 案 | 採らない理由 |
|---|---|
| アプリでの振り分けだけにする | Dynamic Routing を確かめるという目的（C-16）を果たせない |
| Percentage で半分ずつ振り分ける | ダッシュボードで設定できない（2026-11-25） |
| Budget Limit（コストの上限）で振り分ける | 検証で上限に届かせにくい。件数の上限なら少ない呼び出しで確かめられる |

## Rationale

- 検証の結果がどちらでも、AI コメントの機能とモデルの比較（AC-8）は成り立つ。

## Consequences

- ルートは OpenAI chat completions の形式だけを受け付ける。AI コメントの入力はこの形式にする。
- ルートの定義はゲートウェイごとに要る。`board-dev` と `board-prod` に同じルートを作る。
