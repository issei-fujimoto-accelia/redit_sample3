# 開発とリリースの手順

このサンプル（web と api の2つの Worker、D1、Workers AI、AI Gateway、Cloudflare Access）を、開発環境と本番環境を持つ業務アプリとして回すための手順をまとめる。

- 何に注意するかと、その理由は `production-readiness.md` にある。本書は「どの順に何をするか」を書く。
- 本番環境はまだ作っていない（OV-40）。本番の手順は、作った後に使う前提で書いている。
- 「未整備」と書いた箇所は、今はその仕組みやスクリプトがない。8章に検討の足りない点としてまとめた。

---

## 1. 全体像

### 1.1 環境

```mermaid
flowchart LR
  subgraph PC["開発者の PC"]
    LW["web<br/>vite dev"] -->|Service Binding| LA["api<br/>wrangler dev"]
    LA --> LD[("D1<br/>ローカル")]
  end
  subgraph CF["Cloudflare アカウント"]
    ACC["Cloudflare Access"]
    subgraph DEV["開発（env: dev）"]
      DW["board-web-dev"] -->|Service Binding| DA["board-api-dev"]
      DA --> DD[("board-db-dev")]
    end
    subgraph PROD["本番（env: production）"]
      PW["board-web-production"] -->|Service Binding| PA["board-api-production"]
      PA --> PD[("board-db")]
    end
    GD["AI Gateway<br/>board-dev"] --> AI["Workers AI"]
    GP["AI Gateway<br/>board-prod"] --> AI
  end
  LA -->|"stage=local"| GD
  DA -->|"stage=deployed"| GD
  PA --> GP
  USER["利用者・開発者"] --> ACC
  ACC --> DW
  ACC --> PW
```

| 環境 | 用途 | データ | 操作する人 |
|---|---|---|---|
| ローカル | 実装と自動テスト | `seed/dev.sql` と手で作ったデータ | 開発者 |
| 開発 | 結合の確認、本番の手順のリハーサル | 試験用のデータ。本番のデータは入れない | 開発者 |
| 本番 | 利用者が使う | 業務のデータ | リリース担当（未整備：8章） |

- AI はローカルでも本物を呼び、課金される。ローカルと開発は同じゲートウェイ `board-dev` を使い、メタデータの `stage` で区別する。
- コードの外にある設定（ゲートウェイ、ルート、Access）は、環境ごとにダッシュボードで管理している。正は ARCHITECTURE 11.3。

### 1.2 開発とリリースのサイクル

```mermaid
flowchart TD
  A["Issue を作る"] --> B["ブランチで実装<br/>ローカルで確認"]
  B --> C["テスト、型検査、レビュー"]
  C --> D["main にマージ（--no-ff）"]
  D --> E["開発環境に反映して確認"]
  E -->|不具合| A
  E --> F{"リリースの判定"}
  F -->|見送り| A
  F --> G["本番リリース"]
  G --> H["差し戻し期限まで監視"]
  H -->|問題なし| I["リリースを閉じる"]
  H -->|問題あり| J["差し戻し"]
  J --> K["原因を調べ、修正の Issue を作る"]
  K --> A
```

各段階を抜けるための条件を次の表に示す。

| 段階 | 抜ける条件 | 章 |
|---|---|---|
| 実装 | 自動テストと型検査が通る。画面はモックと照合済み | 3 |
| マージ | 新しい文脈でのレビューが済み、指摘が片付いている | 3.4 |
| 開発環境 | マイグレーションとデプロイが通り、確認の項目が済んでいる。DB を戻す必要があるリリースは、差し戻しのリハーサルも済んでいる | 4 |
| リリースの判定 | リリースの記録（5.1）が埋まっている | 5.1 |
| 監視 | 差し戻し期限を過ぎ、指標に異常がない | 5.4 |

---

## 2. 変更の種類と扱い

リリースの手順と差し戻し方は、変更の種類で決まる。変更が「旧版と互換」とは、新しいスキーマの上でも、1つ前の api が動くことを指す。

| 変更 | 例 | リリース | 差し戻し |
|---|---|---|---|
| web だけ | 画面の修正 | web をデプロイ | web をロールバック |
| api（後方互換） | エンドポイントの追加 | api、web の順にデプロイ | コードをロールバック |
| D1（旧版と互換） | テーブルや NULL 可の列の追加、インデックスの追加 | マイグレーション、api、web の順 | コードだけ戻す。スキーマは残してよい |
| D1（旧版と非互換） | 列の削除や改名、型の変更、データの書き換え | メンテナンス中に行う（5.3） | DB を Time Travel で戻し、コードも戻す（6.3） |
| AI の設定 | モデル、プロンプト、`cacheKey` の変更 | api のデプロイ | コードをロールバック |
| コードの外の設定 | ゲートウェイ、ルート、Access、支出の上限 | ダッシュボードで変更し、記録する | 記録した変更前の値に戻す（手作業） |

- 非互換の変更は、できる限り互換の変更に分けて出す（列を足す → 新しい列を使うコードを出す → 古い列を消す。`production-readiness.md` 4.1）。分ければ、メンテナンスと DB の復元が要るのは「古い列を消す」リリースだけになる。
- 1回のリリースに、非互換の D1 の変更を複数入れない。差し戻す単位が大きくなる。

---

## 3. 開発

### 3.1 Issue とブランチ

1. Issue を作り、変更の種類（2章）と、マイグレーションの有無を書く。
2. `issue/NNN-<名前>` のブランチを切る。

### 3.2 ローカルで動かす

```sh
npm run db:migrate:local -w @board/api   # 初回とマイグレーションの追加後
npm run db:seed:local -w @board/api      # 初回だけ
npm run dev -w @board/api                # 別のターミナル
npm run dev -w @board/web                # http://localhost:5173
```

- 画面は HMR で反映される。api の変更は wrangler が再起動する。
- 画面の状態は `?state=<状態>` の固定データで確かめる（TEST_STRATEGY 5章）。

### 3.3 スキーマとデータの変更

1. マイグレーションのファイルを作る。作り方は次のどれでもよい。当てるのは、どの場合も `wrangler d1 migrations apply` にする。

   | 作り方 | コマンド | 注意 |
   |---|---|---|
   | 手書き（現状） | `npx wrangler d1 migrations create board-db-dev <名前> --env dev` | スキーマの型を自分で合わせる |
   | Drizzle | `npx drizzle-kit generate` | `wrangler.jsonc` に `migrations_pattern` を設定する。`drizzle-kit push` は使わない |
   | Prisma | `npx prisma migrate diff --from-local-d1 --to-schema <schema> --script` | 出力を `migrations/` のファイルに保存する |

2. 生成された SQL を読み、2章のどの種類かを判断して Issue に書く。
3. ローカルに当て、テストを通す。
4. 旧版と互換のはずなら、1つ前のコミットの api のテストを、新しいスキーマに対して通す（未整備：8章）。
5. データの書き換えは、マイグレーションと分けてスクリプトにする。何度流しても同じ結果になり、件数を区切って処理する形にする（`production-readiness.md` 4.2）。

当てたマイグレーションのファイルは書き換えない。直すときは新しいファイルを足す。

### 3.4 確認とマージ

```sh
npm run typecheck
npm test
python3 <skills>/design-review/scripts/ui_diff.py --root .   # 画面を変えたとき
```

1. 新しい文脈でレビューし、指摘を直す。
2. 記録を `docs/work/reviews/` に残す。
3. `git merge --no-ff` で main に入れる。

---

## 4. 開発環境への反映

main の内容を開発環境に出し、本番と同じ順で確かめる。本番の手順のリハーサルを兼ねる。

```sh
# 1. 未適用のマイグレーションを確かめる
npx wrangler d1 migrations list board-db-dev --env dev --remote   # apps/api で実行

# 2. 戻す時点を記録する（D1 の変更があるとき）
npx wrangler d1 time-travel info board-db-dev --env dev --json

# 3. マイグレーション、api、web の順に出す
npm run db:migrate:dev -w @board/api
npm run deploy:dev -w @board/api
npm run deploy:dev -w @board/web
```

4. 動作を確かめる。
   - スモークテスト：ログイン、投稿、コメント、`@ai`。
   - 変更した機能の確認。
   - ゲートウェイのログに `feature` ごとの行があり、エラーがないこと。
   
   手順は `verify/2026-11-27-deploy-dev.md` の4、5章を使う。
5. DB を戻す必要があるリリース（2章の「旧版と非互換」）では、6.3 の差し戻しを開発環境で一度通す。その後、もう一度当て直す。所要時間を記録し、本番の差し戻し期限の判断に使う。

---

## 5. 本番リリース

### 5.1 リリースの記録

リリースごとに次を書き、判定で確かめる。置き場所は未整備（8章）。

| 項目 | 内容 |
|---|---|
| 対象 | コミットの ID、Issue |
| 変更の種類 | 2章のどれか。メンテナンスの要否 |
| マイグレーション | 当てるファイル（`migrations list` の結果） |
| bookmark | 適用の直前に取った値 |
| 版 | デプロイ前と後の、api と web の版の ID（`wrangler versions list`） |
| 差し戻し期限 | 「この時刻までは、その間のデータを捨てて戻してよい」とする期限 |
| コードの外の変更 | ゲートウェイ、ルート、Access の変更前と変更後の値 |
| 担当と連絡先 | 作業者、判断者 |

### 5.2 通常のリリース（メンテナンスなし）

旧版と互換の変更だけのとき。コマンドは `apps/api` と `apps/web` で実行する。本番用の npm スクリプトは未整備（8章）。

```sh
# apps/api
npx wrangler versions list --env production                      # 戻す先の版を記録
npx wrangler d1 migrations list board-db --env production --remote
npx wrangler d1 time-travel info board-db --env production --json   # bookmark を記録
npx wrangler d1 migrations apply board-db --env production --remote
npx wrangler deploy --env production --var APP_VERSION:$(git rev-parse --short HEAD)

# apps/web
npx wrangler versions list --name board-web-production            # 戻す先の版を記録
CLOUDFLARE_ENV=production npx vite build && npx wrangler deploy
```

- コードの外の設定を変えるときは、デプロイの前に変える。そして、変更前の値を記録に残す。
- デプロイしたら、スモークテストをする。

### 5.3 非互換の変更を含むリリース（メンテナンスあり）

マイグレーションを当ててから新しい api が動くまでの間は、古い api が新しいスキーマで動く。非互換の変更では、その間の書き込みを止める。

1. メンテナンスにする（方法は未整備：8章）。
2. bookmark を記録する。
3. マイグレーションを当てる。データの書き換えがあれば実行し、件数で整合を確かめる。
4. api、web の順にデプロイする。
5. 担当者だけで動作を確かめてから、メンテナンスを解く。

### 5.4 リリース後の監視

差し戻し期限まで、次を見る。

| 指標 | 見る場所 | 戻す目安 |
|---|---|---|
| api と web のエラー率、応答時間 | Workers のメトリクスとログ | 事前に決める（未整備：8章） |
| AI の失敗率、コスト | ゲートウェイ `board-prod` のログと分析 | 同上 |
| 業務の不具合 | 利用者からの報告 | 判断者が決める |

期限を過ぎたら、その後は DB を戻さない。不具合は前に進む修正（新しいマイグレーションとデプロイ）で直す。

---

## 6. 差し戻し

### 6.1 戻し方を選ぶ

```mermaid
flowchart TD
  S["不具合を確認"] --> Q1{"差し戻し期限内か"}
  Q1 -->|いいえ| FWD["前に進む修正で直す"]
  Q1 -->|はい| Q2{"スキーマが旧版と非互換か<br/>またはデータが壊れたか"}
  Q2 -->|いいえ| CODE["コードだけ戻す（6.2）"]
  Q2 -->|はい| DB["DB とコードを戻す（6.3）"]
```

### 6.2 コードだけ戻す

```sh
npx wrangler rollback <版の ID> --env production -m "<理由>"           # apps/api
npx wrangler rollback <版の ID> --name board-web-production -m "<理由>"  # apps/web。必要なときだけ
```

- 戻す先の版との間で、バインディングを変えていると戻せない。その場合は、前のコミットをチェックアウトしてデプロイし直す。
- 戻した後の web と api の組み合わせが動くかを確かめる。

### 6.3 DB とコードを戻す

```mermaid
sequenceDiagram
  participant O as 作業者
  participant A as Access
  participant W as web / api
  participant D as D1（board-db）
  Note over O,D: リリース時
  O->>D: bookmark を記録
  O->>D: マイグレーションを適用
  O->>W: api、web の順にデプロイ
  Note over O,D: 差し戻し（期限内）
  O->>A: メンテナンスにする（書き込みを止める）
  O->>D: Time Travel で bookmark に復元
  O->>W: api（必要なら web）を前の版に戻す
  O->>W: 担当者だけで確認
  O->>A: メンテナンスを解く
```

```sh
npx wrangler d1 time-travel restore board-db --env production --bookmark=<記録した bookmark>   # apps/api
```

- 書き込みを止めずに戻すと、復元とコードの切り替えの間に、古いコードが新しいスキーマに書き込む（または逆）時間ができる。
- 復元すると、適用履歴（`d1_migrations`）も戻る。
- 復元の結果には、復元前の状態の bookmark が出る。これも記録しておくと、復元自体を取り消せる。
- D1 以外は戻らない。ゲートウェイのログ、キャッシュ、課金は残る（8章）。

### 6.4 戻した後

1. 経過と原因を記録し、修正の Issue を作る。
2. マイグレーションのファイルを直すかどうかは、次で決める。
   - **本番だけを戻した場合：** 開発には当たったままなので、ファイルを書き換えない。直す内容は新しいファイルにする。
   - **開発も同じ bookmark の考え方で戻した場合：** そのファイルはどの環境にも当たっていないので、直してよい。
3. 修正したら、1.2 のサイクルに戻り、開発環境で確かめてから出し直す。

---

## 7. 定期の作業

| 頻度 | 作業 |
|---|---|
| リリースごと | リリースの記録を閉じる。コードの外の設定を変えたら ARCHITECTURE 11.3 を直す |
| 月ごと | ゲートウェイのコストと請求の照合（ARCHITECTURE 12-4）。機能ごとの件数とコストの推移 |
| 随時 | 依存ライブラリの更新（ルーターと画面の遷移を通して確かめる。ADR-2）。モデルの廃止の告知の確認 |

監視と運用の観点は `production-readiness.md` 5章にある。

---

## 8. 検討の足りない点

| # | 項目 | 今の状態と問題 | 案 |
|---|---|---|---|
| 1 | メンテナンスの方法 | 書き込みを止める仕組みがない。5.3 と 6.3 が実行できない | Access のポリシーを一時的に担当者だけにする。または api に読み取り専用のフラグを持たせる。フラグにする場合は、戻す先の版にもその処理が入っている必要がある |
| 2 | 本番用のスクリプト | `:dev` のスクリプトしかない。本番のコマンドを手で打つと、`--env` の付け忘れで開発を壊す、または本番を壊す | `db:migrate:prod`、`deploy:prod` を足し、bookmark と版の ID を記録まで自動で行う。本番の D1 の ID も未設定 |
| 3 | CI/CD と権限 | 手元の `wrangler login` で誰でも本番を操作できる | CI から、権限を絞った API トークンでデプロイする。本番には承認を挟む |
| 4 | 戻す判断の指標 | 監視と通知がなく、5.4 の「戻す目安」が決まっていない | エラー率、AI の失敗率、コストのしきい値を決め、通知を設ける |
| 5 | 差し戻し期限の決め方 | 期限の長さと、期限内に作られたデータを捨ててよいと誰が判断するかが決まっていない | 業務の担当と合意し、リリースの記録に書く。期限内の書き込みを別に保存しておくかも決める |
| 6 | 復元の所要時間 | Time Travel の復元にかかる時間と、その間の挙動を試していない | 開発環境で本番に近い量のデータを使って試し、記録する（4章の5） |
| 7 | D1 以外の副作用 | 復元してもゲートウェイのキャッシュは残る。要約の `cacheKey` は投稿とコメント数で決まる。そのため、戻した後にコメント数が同じ数に戻ると、消えたコメントを含む要約が返ることがある | キャッシュの TTL を短くする。`cacheKey` に最新のコメントの ID を含める |
| 8 | 新旧の互換の確かめ方 | 「新しいスキーマで旧版の api が動く」ことを確かめる仕組みがない（3.3 の4） | CI で、1つ前のコミットの api のテストを、新しいマイグレーションを当てた D1 に対して流す |
| 9 | 段階的デプロイ | web と api の2つの Worker を段階的に切り替えると、版の組み合わせがずれる（version skew）。静的アセットでも起きる。本書では使っていない | 使うなら、version affinity で利用者を同じ版に寄せる。api の後方互換を前提に、試してから採用する |
| 10 | コードの外の設定の管理 | ゲートウェイ、ルート、Access の変更は手作業で、記録も任意。コードと一緒に戻らない | Terraform か API で管理し、リリースの記録と結び付ける |
| 11 | リリースの記録の置き場所 | 5.1 の記録を置く場所と書式が決まっていない | `docs/work/releases/YYYY-MM-DD.md` か、リリースの Issue に置く |
| 12 | データの書き換えの実行手段 | スクリプトの置き場所、本番での実行の仕方と権限が決まっていない | `apps/api/scripts/` に置き、`wrangler d1 execute --remote --file` か、管理用の Worker で実行する |
| 13 | ORM の導入 | Drizzle や Prisma を使うかが決まっていない。今は生の SQL と手書きの型 | Drizzle を入れるなら、既存の `0001_init.sql` との揃え方（取り込み）を先に決める |
| 14 | Access の分離 | 開発と本番が同じ Access のアプリケーションと AUD を使う | 本番の構築時に分ける（`production-readiness.md` 1章） |

---

## 参考

- [Rollbacks · Cloudflare Workers docs](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
- [Gradual deployments · Cloudflare Workers docs](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/gradual-deployments/)
- [Version skew and static assets · Cloudflare Workers docs](https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/)
- [Migrations · Cloudflare D1 docs](https://developers.cloudflare.com/d1/reference/migrations/)
- [Time Travel and backups · Cloudflare D1 docs](https://developers.cloudflare.com/d1/reference/time-travel/)
- [Wrangler commands · Cloudflare D1 docs](https://developers.cloudflare.com/d1/wrangler-commands/)
- [Prisma ORM and Cloudflare D1](https://www.prisma.io/docs/orm/overview/databases/cloudflare-d1)
