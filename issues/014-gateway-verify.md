---
created_at: 2026-11-25
status: done
type: feature
plan: [W-6]
requirements: [NFR-7, NFR-9]
requires: human
---

# 014 ゲートウェイの作成と設計の前提の確認

元計画：[IMPLEMENTATION_PLAN.md W-6](../docs/D2/IMPLEMENTATION_PLAN.md#21-基盤)

## Background

IMPLEMENTATION_PLAN の W-6 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [013-ai-module](013-ai-module.md)

## Scope

- ゲートウェイ `board-dev`、`board-prod` とルート `board-reply` を作る（ARCHITECTURE 11.3節、7.3節）
- ARCHITECTURE 12節の1（ルートで Workers AI）と2（本文なしでトークン数とコストが残る）を確かめる
- 結果を ARCHITECTURE 12節と `docs/work/verify/` に残す

## Out of scope

- AI の機能の実装

## Implementation notes

- 人：ダッシュボードでゲートウェイとルートを作り、ログの設定を変える
- エージェント：ローカルで `runAI` を呼ぶ手順を用意し、結果を記録する
- 12節の2は `board-dev` に本番と同じログの設定を一時的に入れて確かめ、終わったら戻す
- 前提が違ったら ADR-7、ADR-8 と ARCHITECTURE を直す変更 Issue を作り、020、021、022、023 の前に行う

## Acceptance criteria

- [x] AC-2：ローカル開発で AI の機能を使うと、ログの実行区分が local になる
- [x] ARCHITECTURE 12節の1と2の結果が記録されている
- [x] `npm test` が通る

## Tests

- 自動テストなし。手動の確認は Acceptance criteria に書いた

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| adr/ADR-7 | ルートを Percentage から Rate Limit（上限の内側は 70B、外側は 8B）に変更。Percentage はダッシュボードで設定できない | 反映済み（2026-11-25 ユーザーが決定） |
| ARCHITECTURE.md 7.3節 | ルートの構成と設定の表 | 反映済み |
| adr/ADR-7 | Rate Limit は切り替わらず、機能ごとの分岐（Conditional）に変更。タイトル提案もルートで呼ぶ | 反映済み（2026-11-25 ユーザーが決定） |
| ARCHITECTURE.md 7.1節、7.3節 | `MODEL_TITLE` の既定値をルートに。ルートで呼ぶときは推論を止める | 反映済み |
| REQUIREMENTS.md AC-8 | 「AI コメントとタイトル提案で、機能ごとに別のモデルを確認できる」に変更 | 反映済み |
| PROJECT_OVERVIEW.md OV-14 | 備考を「機能ごとにモデルを選ぶ」に変更 | 反映済み |
| issues/036 | AC-8 の文言 | 反映済み |

## 実装メモ

- 確認の手順と結果：`docs/work/verify/2026-11-25-gateway.md`。確認用の Worker：`apps/api/scripts/gateway-check.ts`（ローカル専用、デプロイしない）。
- ルートで Workers AI のモデルを使えた（12節の1）。Model ノードの ID の警告は、表示だけで使えるかを判断できない。
- Percentage はダッシュボードで設定できず、Rate Limit は上限を超えても切り替わらなかった。ユーザーの決定で、機能ごとの分岐（Conditional）にした（ADR-7）。
- バインディングの `gateway.metadata` で送ったメタデータは、ルートの Conditional で読める。
- バインディング経由の失敗は `AiGatewayError: 7003: Error` だけで、理由が出ない。
- ルートで呼ぶときは `chat_template_kwargs.enable_thinking: false` を足す（推論モデルに切り替えたとき用）。
- AC-2、AC-8、12節の2はユーザーが確認した。
