# 検討メモ：Workers AI と AI Gateway の設計

作業中の記録。ID は定義せず参照だけする。Architecture や ADR を作るときの材料にする。
元の検討：[Cloudflare AI Gateway 調査メモとサンプル構成案](https://claude.ai/artifact/GV2LDWyAmQuPZtJwsriTSp)（2026-11-19）

## 1. 構成案

- web と api をそれぞれ Hono の Worker にし、Service Binding でつなぐ（OV-35 の推奨案）。
- api の Worker は公開 URL を持たない（`workers_dev: false`）。CORS が不要になり、AI を呼ぶ API を外部から直接叩かれない。
- 環境ごとに Worker、D1、ゲートウェイを用意し、Workers AI だけを共有する（OV-28, OV-29, OV-31）。

```
開発                                  本番
board-web-dev                         board-web-production
  └ Service Binding                     └ Service Binding
board-api-dev                         board-api-production
  ├ D1: board-db-dev                    ├ D1: board-db
  └ AI Gateway: board-dev               └ AI Gateway: board-prod
          └──────── Workers AI（アカウントで共有）────────┘
```

## 2. 環境分離

| 対象 | 開発 | 本番 | 分け方 |
|---|---|---|---|
| Worker（web） | `board-web-dev` | `board-web-production` | wrangler の env。名前は `<name>-<env>` になる |
| Worker（api） | `board-api-dev` | `board-api-production` | 同上 |
| D1 | `board-db-dev` | `board-db` | env ごとに `d1_databases` を書く |
| ゲートウェイ | `board-dev` | `board-prod` | env ごとの `vars.AI_GATEWAY_ID`。ダッシュボードで事前に作る |
| ルート | `board-dev` 上の `board-reply` | `board-prod` 上の `board-reply` | ゲートウェイごとに定義する。同じ名前で2つ持つ |
| Workers AI | 共有 | 共有 | 分けられない |
| 無料枠、レート上限 | 共有 | 共有 | 無料枠は 10,000 Neurons/日。テキスト生成は 300 リクエスト/分 |

- ローカル開発（`wrangler dev`、Vite）では D1 はローカルで再現される。AI バインディングは常に本物に接続し、課金される（OV-32）。
- ローカル開発も `board-dev` を使い、メタデータの `stage: "local"` で区別する。
- バインディングと `vars` は env に継承されない。トップレベルにバインディングを書かず、`dev` と `production` を両方明示する。`--env` の付け忘れで本番のゲートウェイを使う事故を防ぐ。
- Vite プラグインでは、環境を `--env` ではなく `CLOUDFLARE_ENV` で選ぶ。

```jsonc
// apps/api/wrangler.jsonc（概形）
{
  "name": "board-api",
  "main": "src/index.ts",
  "workers_dev": false,
  "env": {
    "dev": {
      "ai": { "binding": "AI" },
      "vars": { "APP_ENV": "dev", "AI_GATEWAY_ID": "board-dev" },
      "d1_databases": [{ "binding": "DB", "database_name": "board-db-dev", "database_id": "<dev-id>" }]
    },
    "production": {
      "ai": { "binding": "AI" },
      "vars": { "APP_ENV": "production", "AI_GATEWAY_ID": "board-prod" },
      "d1_databases": [{ "binding": "DB", "database_name": "board-db", "database_id": "<prod-id>" }]
    }
  }
}
```

## 3. AI の呼び出し

AI の呼び出しは api の Worker 内の1つのラッパーに集める。ゲートウェイ ID、メタデータ、キャッシュ方針をそこで付ける。

```ts
// apps/api/src/ai.ts（概形）
export async function runAI(c: Ctx, feature: Feature, model: string, input: unknown, ref?: string) {
  const policy = CACHE_POLICY[feature];
  const result = await c.env.AI.run(model, input, {
    gateway: {
      id: c.env.AI_GATEWAY_ID,
      ...policy(ref), // cacheKey / cacheTtl / skipCache
      metadata: { feature, stage: c.env.STAGE, user: c.get("userId"), ref: ref ?? "", version: c.env.APP_VERSION },
    },
  });
  const logId = c.env.AI.aiGatewayLogId; // await の直後に取る
  return { result, logId };
}
```

### メタデータ（1リクエスト最大5件）

| キー | 例 | 使い道 |
|---|---|---|
| `feature` | `moderation`、`title`、`tldr`、`reply` | 機能別の件数とコスト。見積もりの単位 |
| `stage` | `local`、`deployed` | ローカル開発の分を除いて集計する |
| `user` | 利用者 ID | 利用者あたりの使用量。Spend limits の単位 |
| `ref` | 投稿 ID | D1 のデータとログを突き合わせる |
| `version` | git のコミット | プロンプトの変更前後でトークン数を比べる |

### キャッシュ方針

| 機能 | 設定 | ヒットする場面 |
|---|---|---|
| モデレーション（OV-11） | 既定のキー、TTL 1日 | 同じ文面の連投 |
| タイトルとフレアの提案（OV-12） | 既定のキー、TTL 1時間 | 同じ本文でボタンを再び押す |
| スレッドの要約（OV-13） | `cacheKey: tldr:<postId>:<コメント数>`、TTL 1日 | コメントが増えるまで全閲覧者で共有 |
| AI のコメント（OV-14） | `skipCache: true` | なし |

- ゲートウェイのキャッシュは、リクエスト全体の完全一致で効く。
- Workers AI のプロンプトキャッシュ（入力の前半を再利用し、入力単価を下げる）とは別のもの。

### Dynamic Routing（`board-reply`）

- AI のコメント（OV-14）だけを `dynamic/board-reply` で呼ぶ。
- 流れ：Start → Percentage（50/50）→ `@cf/meta/llama-3.1-8b-instruct-fp8-fast` か `@cf/meta/llama-3.3-70b-instruct-fp8-fast` → End。
- 70B の前に Budget Limit を置き、上限を超えたら 8B に切り替える。
- 選ばれたモデルは `getLog(logId)` の `model` で確かめ、D1 のコメントにも保存する。
- AI のコメントへの投票を `patchLog` で feedback と score に書き込む（OV-15）。

公式ドキュメントで確かめられなかった点（OV-41）：

- Model ノードで Workers AI のモデルを指定できるか
- バインディングの `metadata` を Conditional ノードの条件に使えるか
- ルートは OpenAI chat completions 形式だけを受け付ける。llama-guard はルートを通せない見込み

### 本番の月額の見積もり（OV-18）

開発のゲートウェイのログを `feature` で絞り、1回あたりの平均コストを取る。

```
月額 ≈ 30 × Σ（機能ごと）1日の呼び出し数 × (1 − キャッシュのヒット率) × 1回あたりの平均コスト
```

開発では同じ操作の繰り返しが多く、ヒット率が本番より高く出やすい。ヒット率は開発の実測値を使わず仮定で置く。

## 4. モデルの単価（参考）

| モデル | 入力（$/100万トークン） | 出力（$/100万トークン） |
|---|---|---|
| `@cf/meta/llama-guard-3-8b` | 0.484 | 0.030 |
| `@cf/meta/llama-3.2-3b-instruct` | 0.051 | 0.335 |
| `@cf/meta/llama-3.1-8b-instruct-fp8-fast` | 0.045 | 0.384 |
| `@cf/meta/llama-3.3-70b-instruct-fp8-fast` | 0.293 | 2.253 |

2026-11-19 時点の Workers AI Pricing の値。超過分は $0.011 / 1,000 Neurons。

## 5. 懸念と検証

| 懸念 | 何が起きるか | 検証と対策 |
|---|---|---|
| ローカル開発でも課金 | AI バインディングは常に本物に接続し、推論はレート上限にも数えられる | `stage: local` で集計し、1日の開発で何 Neurons 使うかを実測する |
| 共有のレート上限 | 開発の負荷試験が本番の枠（テキスト生成 300 リクエスト/分）を食う | `board-dev` に低めのレート制限を設定し、開発側で止められるか確かめる |
| 投稿時のレイテンシ | モデレーションを同期で実行すると、投稿が遅くなる | 同期の判定と、`waitUntil` での後追いの判定を比べる。ログの duration で測る |
| 障害と 429 | Workers AI のエラーやゲートウェイのレート制限で、機能が止まる | 自動リトライとルートのフォールバックを試す。AI の機能だけ止まることを確かめる |
| ログ ID の取り違え | `aiGatewayLogId` は直前の1件だけを保持する | 同じリクエスト内で並列に呼んだときの挙動を確かめる。危うければ順に呼ぶ |
| ログに投稿の本文が残る | 本番の投稿は個人情報を含みうる | 本文を残さない設定でも、トークン数とコストが見えるかを確かめる（OV-43） |
| 日本語の品質 | 小さいモデルと llama-guard の日本語の精度が不明 | 日本語の投稿サンプルで、判定と要約の質を確かめる |
| 応答の形式 | モデルやルートの経由で、戻り値の形が変わる | 応答を正規化する関数を挟む |
| ゲートウェイ設定の差 | ゲートウェイとルートは wrangler で管理できず、環境間でずれる | 設定を API で取得して比べる手順を用意する |
| コストの表示 | ゲートウェイの cost と、実際の請求（Neurons）が一致するか不明 | `getLog` の cost と請求画面を突き合わせる |

## 6. 既存のデザインとの差

- 既存の UX_STRUCTURE.md は、コミュニティの探索と参加（FLW-5、SCR-5）、新着と既読を含む。
- このコンセプトは掲示板を「シンプル」にする。コミュニティの範囲は OV-39 で決める。
- AI の機能（OV-11, OV-12, OV-13, OV-14）の画面要素は、既存のモックにない。

## 7. 出典

- [AI Gateway Workers Bindings](https://developers.cloudflare.com/ai-gateway/usage/worker-binding-methods/)
- [Using a dynamic route](https://developers.cloudflare.com/ai-gateway/features/dynamic-routing/usage/)
- [AI Gateway Caching](https://developers.cloudflare.com/ai-gateway/features/caching/)
- [AI Gateway Limits](https://developers.cloudflare.com/ai-gateway/reference/limits/)
- [Workers AI Pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- [Workers AI Limits](https://developers.cloudflare.com/workers-ai/platform/limits/)
- [Wrangler Environments](https://developers.cloudflare.com/workers/wrangler/environments/)
- [Local development](https://developers.cloudflare.com/workers/local-development/)
