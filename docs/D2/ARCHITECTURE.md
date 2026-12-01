# Architecture

要件を満たす構成、責務、データの流れ、環境とデプロイを定める。判断の理由は `docs/D2/adr/` の ADR に書く。

## 1. 全体像

```mermaid
flowchart LR
  B[ブラウザ（SPA）] --> A[Cloudflare Access]
  A --> W[web の Worker<br/>board-web-*]
  W -->|Service Binding| P[api の Worker<br/>board-api-*]
  P --> D[(D1<br/>board-db*)]
  P -->|AI バインディング| G[ゲートウェイ<br/>board-dev / board-prod]
  G --> M[Workers AI<br/>全環境で共有]
```

- 利用者から届くのは web の Worker だけである（ADR-1）。
- AI の呼び出しは、api の Worker からゲートウェイを通して Workers AI に届く（NFR-5）。

## 2. コンポーネントと責務

| コンポーネント | 責務 | 持たない責務 |
|---|---|---|
| SPA | 画面の表示と操作。Hono RPC で API を呼ぶ（ADR-2） | 業務ルール、AI の呼び出し |
| web の Worker | SPA の配信。Access の JWT の検証。`/api/*` を api に渡す（ADR-1、ADR-3） | D1、AI の呼び出し |
| api の Worker | API、業務ルール、D1 の読み書き、AI の機能の実行 | 認証の検証 |
| `ai` モジュール | `env.AI.run` の唯一の呼び出し口。モデル、メタデータ、キャッシュを付ける（ADR-5） | 機能ごとの業務ルール |
| D1 | コミュニティ、投稿、コメント、投票、参加、既読、AI のログ ID の保存 | ― |
| ゲートウェイ | ログ、キャッシュ、レート制限、リトライ、ルート | アプリのデータ |
| Workers AI | 推論 | ― |

## 3. リポジトリの構成

npm のワークスペースにする。

| 場所 | 内容 |
|---|---|
| `apps/web/` | web の Worker（`src/worker.ts`）と SPA（`src/client/`）。`vite.config.ts` と `wrangler.jsonc` |
| `apps/api/` | api の Worker。`src/routes/`、`src/ai/`、`migrations/`、`wrangler.jsonc` |
| `packages/shared/` | 機能名とメタデータの型、文字数の上限。API の型（`AppType`）は web が `@board/api` の型の宣言（`dist-types/`）から使う |
| `apps/*/test/` | 自動テスト（TEST_STRATEGY.md） |
| `docs/`、`spec/` | 文書 |

## 4. データの流れ

### 4.1 投稿とコメントの作成（モデレーション）

```mermaid
sequenceDiagram
  participant S as SPA
  participant P as api
  participant AI as ai モジュール
  participant D as D1
  alt 同期方式
    S->>P: 作成
    P->>AI: moderation
    AI-->>P: 判定（失敗なら ok:false）
    P->>D: 適切または失敗なら保存（失敗は未判定）
    P-->>S: 作成結果か拒否の理由
  else 非同期方式
    S->>P: 作成
    P->>D: 保存（未判定）
    P-->>S: 作成結果
    P->>AI: waitUntil で moderation
    P->>D: 判定を反映（不適切なら非表示）
  end
```

- 方式は `MODERATION_MODE`（`sync` / `async`）で切り替える（FR-M-2）。`sync` 以外の値は非同期方式として扱う。
- 判定は llama-guard の応答（`safe`、または `unsafe` と分類）を読む。分類が複数なら先頭の1つを使う。読めない応答は判定の失敗として扱う（FR-M-8）。
- 非同期方式の判定の待ちと失敗は、どちらも未判定として表示する（FR-M-6、FR-M-8、ADR-6）。

### 4.2 タイトル提案

- SPA が本文を送り、api が `title` 機能で AI を呼び、案を返す（FR-T-1）。
- 失敗したときは、SPA は案の欄を出さず、入力を続けられる（NFR-12）。

### 4.3 要約

- 投稿の取得とは別の API で要約を取る。SPA は投稿を先に表示し、要約を後から出す。
- api は `cacheKey` を `summary:<投稿 ID>:<コメント数>` にして AI を呼ぶ（NFR-11）。
- 要約は D1 に保存しない。キャッシュの動きをゲートウェイで確かめるためである。
- AI に渡すのは、投稿のタイトルと本文、表示するコメントを古い順に合わせて8,000字までとする。
- 既知の制約：キーはコメント数だけで決まる。削除や非表示で減った後に同じ数に戻ると、前の要約（消えたコメントの内容を含みうる）がキャッシュから返る（TTL 1日）。NFR-11 の簡易な形として受け入れる。

### 4.4 AI コメント

```mermaid
sequenceDiagram
  participant S as SPA
  participant P as api
  participant AI as ai モジュール
  participant G as ゲートウェイ
  participant D as D1
  S->>P: 「@ai」を含むコメント
  P->>D: コメントを保存
  P-->>S: 作成結果
  P->>AI: waitUntil で ai_comment（dynamic/board-reply）
  AI->>G: ルートで振り分け
  AI->>G: getLog(logId) でモデルを取得
  P->>D: AI コメントを保存（モデル、ログ ID）
```

- api はコメントの作成の応答に `aiRequested` を返す。SPA は、そのコメントの下に作成中であることを表示し、`GET /api/comments/:id/replies` を3秒おきに30秒まで取り直す。AI の返信が届いたら表示し、届かなければ開き直すよう案内する（FR-A-9）。
- 取り直しは返信だけを取り、既読の時刻を動かさない（投稿の取得は既読にするため使わない）。
- 振り分けの方法は ADR-7 に従う。
- 使われたモデルは `getLog(logId)` で取る。ログは遅れて記録されるため1秒おきに3回まで試し、取れなければ指定したモデル名（`dynamic/board-reply`）を保存する。
- 非同期方式では、判定の後に AI コメントを作る。応答の後の AI の呼び出しを並列にしない（12節の3）。不適切と判定したコメントには作らない。

### 4.5 AI コメントへの投票

- 投票を保存した後、api は waitUntil で `patchLog` を呼び、評価を記録する（ADR-9）。

## 5. 保存

- D1 だけを使う。R2 は使わない（OV-23）。
- テーブル、制約、文字数の上限は `DATA_DESIGN.md` で決める。
- AI に関わる列として、モデレーションの状態、AI コメントのモデルとログ ID を持つ。
- D1 のスキーマは `apps/api/migrations/` の SQL で管理し、`wrangler d1 migrations apply --env <env>` で適用する。

## 6. 外部サービス

| サービス | 使い方 | 設定の場所 |
|---|---|---|
| Cloudflare Access | web の Worker の前で認証する | Zero Trust のダッシュボード |
| Cloudflare D1 | 環境ごとに1つ | `apps/api/wrangler.jsonc` |
| AI Gateway | 環境ごとに1つのゲートウェイ（ADR-4） | AI Gateway のダッシュボード（11節） |
| Workers AI | 全環境で共有 | `apps/api/wrangler.jsonc` の `ai` |

## 7. AI の呼び出し

### 7.1 機能と設定

| 機能名 | 要件 | モデルの環境変数 | 既定値 | キャッシュ |
|---|---|---|---|---|
| `moderation` | FR-M-1 | `MODEL_MODERATION` | `@cf/meta/llama-guard-3-8b` | 既定のキー、TTL 1日 |
| `title` | FR-T-1 | `MODEL_TITLE` | `dynamic/board-reply` | 既定のキー、TTL 1時間 |
| `summary` | FR-S-1 | `MODEL_SUMMARY` | `@cf/meta/llama-3.1-8b-instruct-fp8-fast` | `summary:<投稿 ID>:<コメント数>`、TTL 1日 |
| `ai_comment` | FR-A-4 | `MODEL_AI_COMMENT` | `dynamic/board-reply` | 使わない（`skipCache`） |

- モデルを変えるときは、環境変数を変えて再デプロイする（NFR-8）。
- 入力は、どの機能も OpenAI chat completions の `messages` の形にそろえる。
- ルート（`dynamic/`）で呼ぶときは、入力に `chat_template_kwargs: { enable_thinking: false }` を足し、推論モデルに推論を止めさせる（7.3節）。
- 応答の形はモデルで違うため、`ai` モジュールで文字列に正規化する。

### 7.2 メタデータ

| キー | 値 | 目的 |
|---|---|---|
| `feature` | 7.1 の機能名 | 機能ごとの集計（AC-3、AC-4） |
| `stage` | `local` / `deployed` | ローカル開発の分を分ける（AC-2） |
| `ref` | 対象の投稿かコメントの ID。タイトル提案は投稿の前なので、呼び出しごとの ID | D1 のデータとログの突き合わせ |
| `version` | デプロイしたコミットの短い ID | プロンプトを変えた前後の比較 |

1回の呼び出しで付けられるメタデータは5件までである。

### 7.3 ルート `board-reply`

- Start → Conditional → Model → End とする（ADR-7）。

| ノード | 設定 |
|---|---|
| Conditional | `metadata.feature` が `ai_comment` に等しいか |
| Model（true：AI コメント） | `@cf/meta/llama-3.1-8b-instruct-fp8-fast` |
| Model（false：タイトル提案） | `@cf/meta/llama-3.2-3b-instruct` |

- Model ノードでは `@cf/meta/llama-3.2-3b-instruct` などに「モデルの ID を確かめてください」と表示されたが、呼ぶと使えた（2026-11-25）。表示だけで使えるかを判断しない。
- `@cf/deepseek-ai/deepseek-v4.1-flash-1017` は無料プランで使えなかった。

- ルートの分岐が読めるのはメタデータだけで、バインディングの `gateway.metadata` で送ったものも読める（2026-11-25 に確認）。
- Rate Limit ノードは、上限を超えても切り替わらないことがあった（2026-11-25）。

## 8. 障害時の扱い

| 起きること | 扱い | 要件 |
|---|---|---|
| モデレーションの失敗 | 投稿とコメントを受け付け、未判定にする | FR-M-8 |
| タイトル提案の失敗 | 案を出さない。投稿の作成は続けられる | NFR-12 |
| 要約の失敗 | 要約の欄を出さない | FR-S-2 |
| AI コメントの失敗 | AI コメントを作らない | FR-A-7 |
| ゲートウェイのレート制限（429） | AI の失敗として扱う | NFR-12 |
| patchLog の失敗 | 無視する。投票は成り立つ | ADR-9 |
| D1 の失敗 | API は 500 を返し、SPA はエラーを表示する | ― |

- リトライはゲートウェイの設定で行い、アプリでは繰り返さない。
- AI の失敗は、`ai` モジュールが `{ ok: false, reason }` で返す（ADR-5）。`reason` は `error`、`rate_limited`（429）、`invalid_response`（応答を読めない）とする。

## 9. 認証と認可

- Access の認証を、web の Worker が JWT で確かめる（ADR-3）。
- 削除できるのは作成者だけである。api の Worker が `X-Board-User` と作成者を比べる（FR-P-4、FR-K-4）。
- 管理者の役割は持たない。

## 10. ログと個人情報

- 開発のゲートウェイは、本文を含めてログを残す。投稿の内容とモデルの応答を確かめるためである。
- 本番のゲートウェイは本文を残さない。方法は ADR-8 に従う（NFR-9）。
- メタデータに、メールアドレスを入れない。

## 11. 環境とデプロイ

### 11.1 環境ごとのリソース

| 対象 | 開発 | 本番 |
|---|---|---|
| web の Worker | `board-web-dev` | `board-web-production` |
| api の Worker | `board-api-dev` | `board-api-production` |
| D1 | `board-db-dev` | `board-db` |
| ゲートウェイ | `board-dev` | `board-prod` |
| Access のアプリケーション | web の開発用ホスト名 | web の本番用ホスト名 |

- wrangler の env を `dev` と `production` にする。トップレベルにはバインディングを書かない。
- バインディングと `vars` は env に継承されないため、env ごとに書く。

### 11.2 環境変数

| 変数 | Worker | 内容 |
|---|---|---|
| `APP_ENV` | web、api | `dev` / `production` |
| `STAGE` | web、api | `local` / `deployed`。ローカル開発では `.dev.vars` で `local` にする |
| `AI_GATEWAY_ID` | api | `board-dev` / `board-prod` |
| `MODEL_MODERATION`、`MODEL_TITLE`、`MODEL_SUMMARY`、`MODEL_AI_COMMENT` | api | 7.1 の表 |
| `MODERATION_MODE` | api | `sync` / `async` |
| `ACCESS_TEAM_DOMAIN`、`ACCESS_AUD` | web | Access の JWT の検証 |
| `DEV_USER_EMAIL` | web | ローカル開発の利用者。`STAGE=local` のときだけ使う |
| `APP_VERSION` | api | デプロイ時にコミットの ID を渡す |

### 11.3 ゲートウェイの設定

ゲートウェイはダッシュボードで作り、次の表を正とする。設定を変えたら、この表を先に直す。

| 設定 | `board-dev` | `board-prod` |
|---|---|---|
| ログ | 本文を含めて残す | 本文を残さない（ADR-8） |
| キャッシュの既定 | 無効。リクエストごとに指定する | 同左 |
| レート制限 | 低めに設定し、本番の枠を守る（ADR-4） | 未設定 |
| リトライ | 1回 | 1回 |
| ルート | `board-reply`（7.3） | `board-reply`（7.3） |

### 11.4 ローカル開発

- web は `vite dev`（`@cloudflare/vite-plugin`。画面は HMR）、api は `wrangler dev --env dev` で、別のプロセスとして動かす（`npm run dev -w <パッケージ>`）。
- Service Binding は、開発用のレジストリ（ローカルで動く Worker の一覧）でつながる。wrangler と Vite のプラグインでは、レジストリの既定の場所が違う（wrangler 4.168 は `~/.config/.wrangler/registry`、プラグインの miniflare は `~/.config/cloudflare/dev-registry/v5`）。そのため両方の `dev` の命令で `CLOUDFLARE_DEV_REGISTRY_PATH` をリポジトリの `.wrangler/dev-registry` にそろえる（2026-11-26）。
- D1 のローカルの状態は `apps/api/.wrangler/state` を使う。
- D1 はローカルで再現される。AI バインディングは本物に接続し、課金される（OV-32）。

### 11.5 デプロイ

| 手順 | コマンドの例 |
|---|---|
| D1 のマイグレーション | `wrangler d1 migrations apply board-db-dev --env dev --remote`（`npm run db:migrate:dev -w @board/api`） |
| api のデプロイ | `wrangler deploy --env dev --var APP_VERSION:<コミットの ID>`（`npm run deploy:dev -w @board/api`） |
| web のビルドとデプロイ | `CLOUDFLARE_ENV=dev vite build` の後に `wrangler deploy`（`npm run deploy:dev -w @board/web`）。env はビルドのときに決まり、`wrangler deploy` はビルドの出力の設定を使う |

- api を web より先にデプロイする。API の変更は後方互換にする（ADR-1）。
- フロントエンドだけを直したときは、web だけをデプロイする。
- web の CSS の `src/client/styles/theme.css` は `design-tokens.json` から生成し、コミットする。トークンを変えたら `npm run tokens -w @board/web` で作り直す（生成には uiux_design_skill の `tokens.py` を使う）。
- 本番は `dev` を `production` に替える。本番を実際にデプロイするかは未決である（OV-40）。

## 12. 検証で確かめる前提

設計が前提にしているが、文書で確かめられなかったこと。実装の初期に確かめる。請求との照合だけは、利用が溜まった後に確かめる。

| 前提 | 確かめ方 | 違ったときの扱い | 結果 |
|---|---|---|---|
| ルートの Model ノードで Workers AI のモデルを指定できる（OV-41） | `board-dev` にルートを作り、AI コメントを呼ぶ | ADR-7 の代わりの方法 | 成り立つ（2026-11-25、014） |
| 本番で本文を残さず、トークン数とコストを残せる | ADR-8 の方法を順に試す | ADR-8 の 3、Requirements の見直し | 方法1で問題なし（2026-11-25、014。ユーザーの確認） |
| `aiGatewayLogId` は、並列に呼ばなければ正しい呼び出しを指す | 連続して呼び、ログ ID と D1 を突き合わせる | 呼び出しごとに `getLog` で照合する | 直列の呼び出しでは別の ID が入り、`getLog` でモデルも取れた（2026-11-25）。開発環境でログ画面と突き合わせ、確認した（2026-12-01、036） |
| ゲートウェイのコストが Workers AI の請求と合う | ログのコストの合計と、請求画面の Neurons を比べる | 見積もりに請求画面の値を使う | 未。利用が溜まった後に確かめる（036 の手順書の 12-4） |
| waitUntil の処理が打ち切られずに終わる | AI コメントの作成件数とログの件数を比べる | Queues を検討する（ADR-6） | ローカルで3件とも作られた（2026-11-25）。開発環境でも確認した（2026-12-01、036） |

## 13. 要件との対応

| 要件 | 実現する節と ADR |
|---|---|
| FR-C-1, FR-C-2, FR-C-3, FR-C-4, FR-C-5, FR-C-6, FR-C-7, FR-C-8, FR-C-9, FR-C-10 | 2節（api の Worker）、5節 |
| FR-H-1, FR-H-2, FR-H-3 | 2節（api の Worker）、5節 |
| FR-R-1, FR-R-2, FR-R-3, FR-R-4, FR-R-5, FR-R-6, FR-R-7 | 2節（api の Worker、SPA）、5節 |
| FR-P-1, FR-P-2, FR-P-3, FR-P-4, FR-P-5 | 2節、5節、9節 |
| FR-K-1, FR-K-2, FR-K-4, FR-K-5, FR-K-6 | 2節、5節、9節 |
| FR-V-1, FR-V-2, FR-V-3, FR-V-4, FR-V-5 | 2節、5節 |
| FR-M-1, FR-M-2, FR-M-3, FR-M-4, FR-M-5, FR-M-6, FR-M-7, FR-M-8 | 4.1節、7.1節、8節、ADR-6 |
| FR-T-1, FR-T-2, FR-T-3 | 4.2節、7.1節 |
| FR-S-1, FR-S-2 | 4.3節、7.1節、8節 |
| FR-A-1, FR-A-3, FR-A-4, FR-A-5, FR-A-6, FR-A-7 | 4.4節、7.3節、ADR-6、ADR-7 |
| FR-A-8 | 4.5節、ADR-9 |
| FR-A-9 | 4.4節（`aiRequested`） |
| NFR-1 | 1節、ADR-1 |
| NFR-2 | 3節、ADR-2 |
| NFR-3 | 9節、ADR-3 |
| NFR-4, NFR-5 | 2節、7節、ADR-5 |
| NFR-6, NFR-7 | 11節、ADR-4 |
| NFR-8 | 7.1節、11.2節 |
| NFR-9 | 10節、ADR-8 |
| NFR-10 | 7.2節、ADR-5 |
| NFR-11 | 4.3節、7.1節 |
| NFR-12 | 8節、ADR-5 |
| NFR-13 | 6節 |
| NFR-14 | 5節（上限は DATA_DESIGN.md） |
| NFR-15 | 2節（SPA）。画面の規則は UI 文書 |

## 14. 上流への反映

| 内容 | 影響する上流 |
|---|---|
| ルートで Workers AI のモデルを使えないときの振り分け方を決めた（ADR-7）。反映済み | REQUIREMENTS.md 7節 |
| ADR-8 の 2 を採ると、本番だけ AI バインディングを使わなくなる。未決事項として反映済み | NFR-4 |
| 要約を D1 に保存しないことにした | FR-S-1 |
