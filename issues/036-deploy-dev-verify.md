---
created_at: 2026-11-25
status: done
type: feature
plan: [W-27]
requirements: [NFR-6, NFR-7]
requires: human
---

# 036 開発環境へのデプロイとゲートウェイの受け入れ確認

元計画：[IMPLEMENTATION_PLAN.md W-27](../docs/D2/IMPLEMENTATION_PLAN.md#26-仕上げ)

## Background

IMPLEMENTATION_PLAN の W-27 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [024-ai-feedback-failure](024-ai-feedback-failure.md)
- [029-scr-1-home](029-scr-1-home.md)
- [030-scr-2-community](030-scr-2-community.md)
- [032-scr-3-ai](032-scr-3-ai.md)
- [033-scr-4-submit](033-scr-4-submit.md)
- [034-scr-5-explore](034-scr-5-explore.md)
- [035-scr-6-create](035-scr-6-create.md)

## Scope

- D1、api、web を開発環境にデプロイする（ARCHITECTURE 11.5節）
- Access のアプリケーションを設定する
- ゲートウェイの受け入れ条件と ARCHITECTURE 12節の3、4、5を確かめる

## Out of scope

- 本番のデプロイ（OV-40 が未決）
- AC-10（本番のデプロイのとき。OV-40）

## Implementation notes

- 人：Access の設定、デプロイの実行、ダッシュボードでのログとコストの確認
- エージェント：手順書と確認の記録（`docs/work/verify/`）

- 実装メモ（2026-12-01）：手順は [2026-11-27-deploy-dev.md](../docs/work/verify/2026-11-27-deploy-dev.md)。ユーザーがデプロイし、受け入れの確認が取れた。D1 の ID と Access の値（チームのドメイン、AUD）を wrangler.jsonc に入れた（秘密ではない）。ARCHITECTURE 12節の4（請求との照合）は、利用が溜まった後に確かめる
- デプロイの npm スクリプト（`db:migrate:dev`、`db:seed:dev`、`deploy:dev`）を足した

## Acceptance criteria

- [x] AC-1：開発環境で AI の機能を使うと、開発のゲートウェイにだけログが残る
- [x] AC-2：ローカル開発で AI の機能を使うと、ログの実行区分が local になる
- [x] AC-3：ゲートウェイのログを機能名で絞ると、機能ごとの件数、トークン数、コストがわかる
- [x] AC-4：開発のログから、機能ごとの1回あたりの平均コストを求められる
- [x] AC-5：環境変数でモデルを変えると、ログのモデル名が変わる
- [x] AC-6：コメント数が同じ投稿を2回表示すると、2回目の要約のログがキャッシュのヒットになる
- [x] AC-7：コメントが増えた投稿を表示すると、要約のログがキャッシュのミスになる
- [x] AC-8：AI コメントとタイトル提案を作成すると、ログで機能ごとに別のモデルを確認できる
- [x] AC-9：AI コメントに投票すると、その生成のログに評価が記録される
- [x] AC-16：Cloudflare Access の認証なしでは、画面と API のどちらにも届かない
- [x] ARCHITECTURE 12節の3、4、5の結果を記録した（3と5は確認済み。4は利用が溜まった後に確かめる）
- [x] `npm test` が通る

## Tests

- 自動テストなし。手動の確認は Acceptance criteria に書いた
