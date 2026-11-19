# Goal State：Requirements

## Goal
掲示板と AI の機能、AI Gateway で確認することを、検証できる要件にする。

## Deliverable
- `docs/D2/REQUIREMENTS.md`（FR、NFR、AC）
- `docs/D2/GLOSSARY.md`

## Scope
- 入力：`spec/CONCEPT.md`（承認済み）、`docs/D1/PROJECT_OVERVIEW.md`、`docs/D2/DOCUMENTATION_PLAN.md`
- 既存の UI 文書とモックは参考にするが、要件の基準にしない（OV-34）

## Completion Criteria
- [x] 掲示板の範囲（コミュニティ、投稿、コメント、投票）の振る舞いが決まっている
- [x] AI の4機能の振る舞い（いつ呼ぶか、失敗時にどうするか）が決まっている
- [x] AI Gateway で確認すること（OV-16, OV-17, OV-18, OV-19）が NFR と AC になっている
- [x] 環境とログの制約（OV-28, OV-29, OV-49, OV-50）が NFR になっている
- [x] 範囲外が明記されている
- [x] GLOSSARY に主要な名詞がある
- [x] table-length と trace_check で、この文書の違反がない

## Decision Areas

### 新着と既読
Status: resolved
Known: 新着と既読の管理は要件に含めない。ホームは参加中コミュニティの投稿を新着順と人気順で並べる。

### コミュニティ
Status: resolved
Known: 作成と参加を範囲に含める（OV-47, OV-48）。
Unknown: 退会、作成できる人、投稿に参加が必要か。

### 投稿とコメント
Status: resolved
Known: タイトルと本文、コメントへの返信（OV-07, OV-08）。
Unknown: 編集と削除。返信の深さ。

### 投票
Status: resolved
Known: 上下の投票（OV-09）。
Unknown: 取り消しと切り替え。

### モデレーション（OV-11）
Status: resolved
Known: 同期（判定してから拒否または保存）と非同期（保存して公開し、後で非表示）を環境変数で切り替える。

### タイトルとフレアの提案、要約、AI のコメント（OV-12, OV-13, OV-14）
Status: resolved
Known: 呼ぶタイミングの案は Overview にある。
Unknown: フレアを要件に含めるか。要約を出す条件。AI のコメントの呼び方。

### AI の利用状況の確認（OV-16, OV-17, OV-18, OV-19）
Status: resolved
Known: AI Gateway のダッシュボードだけで確認する。アプリには利用状況を表示しない。

### 非機能
Status: resolved
Known: 環境分離、本番で本文を残さない、モデルを環境変数で変える。
Unknown: AI が失敗したときに掲示板を使い続けられることの基準。応答時間の目安。

## Decisions
- spec を承認（2026-11-19）。C-07 を変更し、R2 は必要なときだけ使う。
- フロントエンドとバックエンドは別の Worker（OV-44）。
- フロントエンドは Vite でビルドする SPA を Hono の Worker で配信（OV-45）。
- 利用者は Cloudflare Access で識別（OV-46）。
- コミュニティの作成と参加を範囲に含める（OV-47, OV-48）。
- モデルは環境変数で変える（OV-49）。
- 本番のゲートウェイは本文をログに残さない（OV-50）。
- AI の利用状況は AI Gateway のダッシュボードだけで確認する（2026-11-19）。
- モデレーションは同期と非同期を環境変数で切り替える（2026-11-19）。
- 次の8点を決定（2026-11-19）：コミュニティは誰でも作成でき、作成者は自動で参加。参加と退会ができ、投稿に参加は不要。作成者は投稿とコメントを削除できる。編集は範囲外。返信は1段まで。投票は1人1票で、押し直しで取り消し、切り替え可。フレアは範囲外でタイトルだけ提案。要約はコメント5件以上。「@ai」で AI コメント（後から表示）。AI が失敗しても掲示板は使え、判定失敗時は受け付けて未判定の印。管理者とモデレーターの役割は持たない。
- 新着と既読の管理は範囲外。既存モックの FLW-1 は見直しの対象（2026-11-19）。
- Dynamic Routing で Workers AI のモデルを指定できるかは、実装の初期に検証する（OV-41）。

## Assumptions
- 人気順はスコアの降順とし、同点は新しい順にする。
- 「@ai」を含む返信には、同じコメントへの返信として AI コメントを作る（返信は1段までのため）。

## Deferred
- 本番環境を実際にデプロイするか（OV-40）。要件ではなく検証の計画で決める。
