# 開発環境へのデプロイと受け入れの確認（Issue 036）

D1、api、web を開発環境（env `dev`）にデプロイし、ゲートウェイの受け入れ条件（AC-1〜9、AC-16）と ARCHITECTURE 12節の3〜5を確かめる。
画面の Issue で後回しにした、本物の AI での確認（タイトルの提案、投稿の拒否）もここで行う。

- 作業は人が行い、結果をエージェントに貼る。エージェントは記録と、設定ファイルの書き換え（ID の反映）を行う。
- 本物の Workers AI を呼ぶため課金される（数十回の呼び出し）。
- コマンドはリポジトリのルートで実行する。Cloudflare にログイン済み（`npx wrangler login`）の状態で行う。

## 0. 前提

| 項目 | 内容 |
|---|---|
| アカウント | 個人のアカウント（無料プラン）。workers.dev のサブドメインは `i-fujimoto.workers.dev` |
| Access | `*.i-fujimoto.workers.dev` を Google 認証のポリシーで守っている。web の `board-web-dev.i-fujimoto.workers.dev` もこれで守られる |
| ゲートウェイ | `board-dev` と `board-prod`、ルート `board-reply`（Conditional で機能ごとに分岐）は 014 で作成済み（ARCHITECTURE 11.3、7.3） |
| 公開する Worker | web だけ。api は `workers_dev: false` で公開の URL を持たない（ADR-1） |

## 1. D1 を作る

```sh
npx wrangler d1 create board-db-dev
```

表示された `database_id` をエージェントに貼る。エージェントが `apps/api/wrangler.jsonc` の `env.dev` の `database_id`（今は `00000000-…`）を置き換える。ID は秘密ではないのでコミットする。

置き換えの後に、マイグレーションと初期データ（コミュニティ3件）を入れる。

```sh
npm run db:migrate:dev -w @board/api
npm run db:seed:dev -w @board/api
```

## 2. Access の値を調べる

web の Worker は、Access が付ける JWT を自分でも検証する（ADR-3）。検証には、守っている Access のアプリケーションの値が要る。

| 値 | 調べる場所 | 設定する変数 |
|---|---|---|
| チームのドメイン | Zero Trust → Settings → Custom Pages などに出る `<チーム名>.cloudflareaccess.com` | `ACCESS_TEAM_DOMAIN` |
| アプリケーションの AUD | Zero Trust → Access → Applications → `*.i-fujimoto.workers.dev` のアプリケーション → Overview の「Application Audience (AUD) Tag」 | `ACCESS_AUD` |

2つの値をエージェントに貼る。エージェントが `apps/web/wrangler.jsonc` の `env.dev.vars` に入れる（どちらも秘密ではない。公開鍵で署名を確かめるための識別子）。

この2つが空のまま web をデプロイすると、`/api/*` はすべて 403（利用者を確認できませんでした）になる。

## 3. デプロイ

api を先にデプロイする（ARCHITECTURE 11.5）。

```sh
npm run deploy:dev -w @board/api    # APP_VERSION にコミットの ID を入れる
npm run deploy:dev -w @board/web    # CLOUDFLARE_ENV=dev でビルドしてからデプロイ
```

web の URL は `https://board-web-dev.i-fujimoto.workers.dev`。

## 4. 動作の確認（スモークテスト）

| 順 | 操作 | 期待 |
|---|---|---|
| 1 | ブラウザで web の URL を開く | Google のログインの後、ホーム（参加中はないので「参加中のコミュニティはまだありません」） |
| 2 | 探す → 自炊のコツに参加 → 投稿の作成で投稿を1件作る | SCR-3 に移り、投稿が出る |
| 3 | `curl -s -o /dev/null -w '%{http_code}\n' https://board-api-dev.i-fujimoto.workers.dev/api/me` | 公開の URL がないため、つながらない（エラーか 404） |

## 5. 受け入れの確認

ゲートウェイのログは、ダッシュボードの AI → AI Gateway → `board-dev` → Logs で見る。メタデータ（`feature`、`stage`、`ref`、`version`）で絞れる。

| # | 確認 | 操作 | 見るところと期待 |
|---|---|---|---|
| AC-16 | Access の認証なしでは届かない | プライベートウィンドウで web の URL を開く。`curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://board-web-dev.i-fujimoto.workers.dev/api/me` | 画面も API も Access のログインへ転送される（302 で `cloudflareaccess.com` へ）。Worker の応答（JSON）は返らない |
| AC-1 | 開発のゲートウェイにだけ残る | 以下の確認で AI の機能を使った後に、`board-prod` のログを見る | `board-dev` にだけ行があり、`board-prod` には増えていない。`board-dev` の行の `stage` は `deployed` |
| AC-2 | ローカルは local | ローカルで AI の機能を1回使う（014、032 で確認済み。必要なら再確認） | その行の `stage` が `local` |
| AC-8 | 機能ごとに別のモデル | ① 投稿の作成で本文を書き「AI で提案」を押す。② コメントで `@ai 冷凍のご飯は何日もちますか？` を送る | `feature=title` の行のモデルが `llama-3.2-3b-instruct`、`feature=ai_comment` の行が `llama-3.1-8b-instruct-fp8-fast` |
| AC-9 | 投票の評価 | ② の AI コメントに上向きの投票をする | その AI コメントを作った行（`feature=ai_comment`）に評価（feedback 👍）が付く |
| AC-6 | 要約のキャッシュのヒット | コメントが5件以上の投稿を開き、コメント数を変えずにもう一度開く | 2回目の `feature=summary` の行がキャッシュのヒット（cached） |
| AC-7 | 要約のキャッシュのミス | 同じ投稿にコメントを1件足してから開く | 新しい `feature=summary` の行がキャッシュのミス（モデルが動く） |
| AC-3 | 機能ごとの件数、トークン、コスト | ログを `feature` ごとに絞る | 件数、入力と出力のトークン数、コストが読める |
| AC-4 | 機能ごとの平均コスト | AC-3 の値（機能ごとの件数とコストの合計）をエージェントに貼る | エージェントが1回あたりの平均を計算し、記録する |
| AC-5 | モデルを変えるとログが変わる | `npx wrangler deploy --env dev --var MODEL_SUMMARY:@cf/meta/llama-3.2-3b-instruct`（`apps/api`）でデプロイし、コメントを1件足した投稿を開く。確認の後、`npm run deploy:dev -w @board/api` で戻す | `feature=summary` の行のモデルが `llama-3.2-3b-instruct` に変わる |
| 投稿の拒否（FR-M-5、AC-11） | 同期方式の拒否 | 投稿の作成で、明らかに不適切な文（特定の人への暴力をほのめかす文など）を投稿する | 投稿されず、入力が残り、「この内容は投稿できませんでした（{分類}）。…」が出る。`feature=moderation` の行がある |

## 6. ARCHITECTURE 12節の3〜5

| # | 前提 | 操作 | 見るところと期待 |
|---|---|---|---|
| 12-3 | ログ ID が正しい呼び出しを指す | `@ai` のコメントを続けて3件送る。少し待ってから `npx wrangler d1 execute board-db-dev --env dev --remote --command "SELECT id, ai_log_id, ai_model, substr(body,1,30) AS body FROM comments WHERE is_ai = 1 ORDER BY created_at DESC LIMIT 5"`（`apps/api`） | 各行の `ai_log_id` が、ログ画面の対応する `feature=ai_comment` の行の ID と一致し、行の `ref`（メタデータ）が元のコメントの ID を指す |
| 12-5 | waitUntil が打ち切られない | 12-3 と同じ | AI コメントが3件そろい、ログの `ai_comment` の行も3件ある |
| 12-4 | ゲートウェイのコストと請求が合う | 確認の後、数日おいてから、ログのコストの合計（期間を決めて）と、Workers AI の請求画面（Neurons と金額）を見比べる | 大きく違わない。違うときは見積もりに請求画面の値を使う（12節）。結果は後日記録してよい |

## 7. 結果

貼られた結果をエージェントが記録する。

| 日付 | # | 結果 |
|---|---|---|
| 2026-12-01 | 1〜4 | D1 の作成、マイグレーションと初期データ、Access の値の設定、api と web のデプロイ、動作の確認（ユーザーが行った） |
| 2026-12-01 | AC-1〜9、AC-16、投稿の拒否 | ユーザーが確かめ、確認が取れた |
| 2026-12-01 | 12-3、12-5 | ユーザーが確かめ、確認が取れた |
| ― | 12-4 | 未。利用が溜まった後に、ログのコストの合計と請求画面を見比べる |
