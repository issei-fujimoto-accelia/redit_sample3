# Test Strategy

要件（`FR`、`NFR`、`AC`）を、どのテストのレベルとファイルで確かめるかを定める。構成と環境は `ARCHITECTURE.md` を参照する。

## 1. 方針

| 項目 | 決定 |
|---|---|
| 自動テストの対象 | api の Worker と web の Worker。SPA の画面は自動テストを書かない |
| Workers AI | 自動テストではすべて差し替える。本物の呼び出しは手動の検証だけで行う |
| 画面 | 手動で確かめる。見た目はモックとの照合（design-review conformance）で確かめる |
| カバレッジ | 数値の目標を置かない。すべての `FR` と `AC` に、テストか手動の確認を対応させる |
| 進め方 | TDD。失敗するテスト、最小の実装、通過、整理の順に進める |
| 実行 | コミットの前に `npm test` で動かす。CI は持たない（IMPLEMENTATION_PLAN 1節） |

## 2. テストのレベル

| 記号 | レベル | 対象 | 道具 | 実行環境 |
|---|---|---|---|---|
| U | 単体 | `apps/api/src/ai/` の関数、入力の検証、設定の読み取り | Vitest | Node |
| I | 結合 | api のルート（D1 を含む）、web の Worker の認証と転送 | Vitest 5 と `@cloudflare/vitest-plugin` 1.9 | workerd |
| M | 手動 | 画面、ゲートウェイのログとコスト、デプロイした環境 | ブラウザ、ダッシュボード | ローカル、開発環境 |

- I の D1 は、`apps/api/migrations/` をテストの前に適用した空のデータベースを使う。
- I の AI バインディングは差し替えの実装を使う（3節）。リモートのバインディングは無効にする。
- I の web の Worker は、api への Service Binding を差し替えの実装にする。
- M の結果は `docs/work/verify/YYYY-MM-DD.md` に、確かめた ID、手順、結果を残す。

## 3. AI の差し替え

| 項目 | 差し替えの動き |
|---|---|
| `env.AI.run` | モデル名ごとに固定の応答を返す。引数（モデル、入力、`gateway`）を記録する |
| 失敗 | 例外と 429 を起こせる。AI の失敗の扱い（ARCHITECTURE 8節）を確かめる |
| `aiGatewayLogId` | 呼び出しごとに決まった値を返す |
| `gateway(id).patchLog` | 呼ばれた引数を記録する。失敗も起こせる |
| `gateway(id).getLog` | ログ ID ごとに決めたモデルを返す（ADR-7） |
| モデレーションの応答 | 安全、不適切（分類付き）、読めない応答の3種類を返せる |

- テストでは、記録した `gateway` の `id`、`cacheKey`、`skipCache`、`metadata` を確かめる。
- 実際のモデルの応答の形は、M で機能ごとに1回ずつ確かめる（5節）。

## 4. テスト名とファイル

- テスト名の先頭に、確かめる ID を書く。例：`it("FR-V-3: 同じ向きを押し直すと投票を取り消す", …)`
- 複数の ID を確かめるときは、読点で並べる。例：`it("FR-M-3, FR-M-4: …", …)`
- ファイルは `apps/api/test/` と `apps/web/test/` に置き、名前を `<対象>.test.ts` にする。
- 実行は、ルートの `npm test` ですべてのワークスペースのテストを動かす。

## 5. 手動の確認

| 対象 | 手順 | 環境 |
|---|---|---|
| 画面の状態 | 各 `SCR-N.md` の状態を、固定データ（`?state=`）で表示して確かめる | ローカル |
| 画面の見た目 | `ui_diff.py` でモックと照合する。差は `waivers.md` か作業にする | ローカル |
| 画面の幅 | モバイル幅とデスクトップ幅で FLW-1, FLW-2, FLW-3, FLW-4, FLW-5, FLW-6, FLW-7, FLW-8 を通す | ローカル |
| モデルの応答の形 | 機能ごとに本物のモデルを1回呼び、正規化した文字列を確かめる | ローカル |
| ゲートウェイ | 6.3節の AC-1 から順に、ダッシュボードのログで確かめる | ローカル、開発環境 |
| 設計の前提 | ARCHITECTURE 12節の5項目を確かめ、結果を12節に戻す | 開発環境 |
| 認証 | AC-16 を、Access の認証なしで画面と API に届かないことで確かめる | 開発環境 |

- 手動の確認は、本物の Workers AI を呼ぶため課金される。無料枠は全環境で共有である（ARCHITECTURE 11.4節）。
- ADR-8 の方法は、`board-dev` に本番と同じログの設定を一時的に入れて確かめる（ARCHITECTURE 12節）。
- AC-10 は、本番をデプロイするときに `board-prod` で確かめる。本番のデプロイは未決である（OV-40）。

## 6. 要件との対応

### 6.1 機能要件

| 要件 | レベル | ファイルまたは手順 |
|---|---|---|
| FR-C-1, FR-C-2, FR-C-3, FR-C-4, FR-C-5, FR-C-7, FR-C-10 | I | `apps/api/test/communities.test.ts` |
| FR-C-8, FR-C-9 | I、M | `apps/api/test/communities.test.ts`、SCR-2、SCR-5 の状態 |
| FR-C-6 | I、M | `apps/api/test/feed.test.ts`、SCR-2 の状態 |
| FR-R-5 | I | `apps/api/test/communities.test.ts` |
| FR-H-1, FR-H-2, FR-H-3 | I | `apps/api/test/feed.test.ts` |
| FR-R-1, FR-R-2, FR-R-3, FR-R-4, FR-R-7 | I | `apps/api/test/reads.test.ts` |
| FR-R-6 | M | SCR-3 の状態 |
| FR-P-1, FR-P-2, FR-P-3, FR-P-4, FR-P-5 | I | `apps/api/test/posts.test.ts`。コメントの表示は `comments.test.ts` |
| FR-K-1, FR-K-2, FR-K-4, FR-K-5, FR-K-6 | I | `apps/api/test/comments.test.ts` |
| FR-V-1, FR-V-2, FR-V-3, FR-V-4, FR-V-5 | I | `apps/api/test/votes.test.ts` |
| FR-M-1, FR-M-2, FR-M-3, FR-M-4, FR-M-6, FR-M-7 | I | `apps/api/test/moderation.test.ts` |
| FR-M-8 | I、M | `apps/api/test/moderation.test.ts`、SCR-1、SCR-2、SCR-3 の状態 |
| FR-M-5 | I、M | `apps/api/test/moderation.test.ts`、SCR-3、SCR-4 の状態 |
| FR-T-1, FR-T-3 | I、M | `apps/api/test/title.test.ts`、SCR-4 の状態 |
| FR-T-2 | M | SCR-4 の状態 |
| FR-S-1, FR-S-2 | I | `apps/api/test/summary.test.ts` |
| FR-A-1, FR-A-3, FR-A-4, FR-A-5, FR-A-7, FR-A-9 | I | `apps/api/test/ai-comment.test.ts` |
| FR-A-6 | M | SCR-3 の状態 |
| FR-A-8 | I、M | `apps/api/test/votes.test.ts`、AC-9 |

廃止した FR-K-3、FR-A-2 は対象にしない。

### 6.2 非機能要件

| 要件 | レベル | ファイルまたは手順 |
|---|---|---|
| NFR-1 | U、I、M | `apps/api/test/config.test.ts`、`apps/web/test/proxy.test.ts`、AC-16 |
| NFR-2 | M | `vite build` が通り、配信した SPA が開ける |
| NFR-3 | I、M | `apps/web/test/auth.test.ts`、`apps/api/test/me.test.ts`、AC-16 |
| NFR-4, NFR-5, NFR-10 | U | `apps/api/test/ai.test.ts` |
| NFR-6 | U、M | `apps/api/test/config.test.ts`、AC-1 |
| NFR-7 | M | AC-2 |
| NFR-8 | U、M | `apps/api/test/ai.test.ts`、AC-5 |
| NFR-9 | M | ARCHITECTURE 12節の2、AC-10 |
| NFR-11 | U、M | `apps/api/test/ai.test.ts`、AC-6、AC-7 |
| NFR-12 | I、M | `apps/api/test/ai-failure.test.ts`、AC-13 |
| NFR-13 | U | `apps/api/test/config.test.ts` |
| NFR-14 | I | `apps/api/test/limits.test.ts` |
| NFR-15 | M | 5節の「画面の幅」 |

- `config.test.ts` は、`wrangler.jsonc` の env ごとのバインディングと、モデルの環境変数の値を確かめる。
- NFR-13 は、モデルの値が `@cf/` か `dynamic/` で始まることで確かめる。

### 6.3 受け入れ条件

| 受け入れ条件 | レベル | ファイルまたは手順 |
|---|---|---|
| AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7, AC-8, AC-9 | M | 5節の「ゲートウェイ」 |
| AC-10 | M | 本番のデプロイのとき（5節） |
| AC-11, AC-12 | I、M | `apps/api/test/moderation.test.ts`、5節の「モデルの応答の形」 |
| AC-13 | I、M | `apps/api/test/ai-failure.test.ts`、AI バインディングを外したローカル |
| AC-14 | I | `apps/api/test/votes.test.ts` |
| AC-16 | M | 5節の「認証」 |
| AC-17, AC-18 | I、M | `apps/api/test/reads.test.ts`、SCR-1、SCR-3 の状態 |
| AC-19 | I | `apps/api/test/comments.test.ts` |

廃止した AC-15 は対象にしない。

## 7. 自動テストで確かめないリスク

| リスク | 確かめ方 |
|---|---|
| モデルの応答の形が想定と違う | 5節の「モデルの応答の形」 |
| ルートで Workers AI のモデルを使えない | ARCHITECTURE 12節、AC-8 |
| 本番でトークン数とコストが残らない | ARCHITECTURE 12節、AC-10 |
| waitUntil の処理が打ち切られる | ARCHITECTURE 12節 |
| 画面がモックとずれる | 5節の「画面の見た目」 |

## 8. 未決事項

なし。

## 9. 上流への反映

該当なし。
