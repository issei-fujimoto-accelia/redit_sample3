# State: design-foundation

## Goal / Deliverable / Completion Criteria
- 成果物：docs/D2/UI_GUIDELINES.md の0〜5節（6節以降は「未作成（design-visual）」）
- 完了条件:
  - [x] 品質方針の解釈と、使わない表現が書かれている
  - [x] ペルソナが PSN-N で定義され、それぞれに利用状況と「デザインへの含意」がある
  - [x] 判断が割れたときに優先するペルソナが決まっている
  - [x] コンセプト、与えたい印象と与えたくない印象、シグネチャーが書かれている
  - [x] 全体の規則が UI-N で定義され、各行に理由と由来がある
  - [x] 品質基準（合格点、比較対象3つ以上、最大ラウンド数）が決まっている
  - [x] 人の確認①が記録されている

## 入力
- base なし（packages = ["design"]）。要件・概要の文書なし。ユーザー判断でインタビューで決める（2026-11-12）。
- 由来は文書の ID がないため、インタビューの決定を `外部:docs/work/design/planning/design-foundation-state.md#Decisions` として扱う。

## Decision Areas
### プロダクト概要
Status: partial
Known: Reddit 風の掲示板（コミュニティ、投稿、コメント、投票）。対象は Web のみ（レスポンシブ）。
Unknown: 機能の範囲
### 品質方針
Status: unresolved
### ペルソナ
Status: unresolved
### 利用状況
Status: unresolved
### コンセプト
Status: unresolved
### 全体の規則
Status: unresolved
### 品質基準
Status: unresolved

## Decisions（ユーザーが決めたこと）
- D-1：Reddit 風の掲示板を作る（2026-11-12）
- D-3：優先ペルソナは「読む人」（閲覧・投票・短いコメント）。投稿する人は副ペルソナ（2026-11-12）
- D-4：端末はスマホと PC が半々（2026-11-12）
- D-5：読む人の目的は「参加中コミュニティの新着を見逃さない」と「深い議論を読み込む」。不満は「既読と未読の区別がつかない」「スレッドの文字組みが読みにくい」（2026-11-12）
- D-6：機能は基本セット（ホームフィード、コミュニティ、投稿詳細＋コメント、投稿作成、投票）（2026-11-12）
- D-7：与えたい印象は「賑わい、気軽、反応が速い」。与えたくない印象は「硬い、寂しい」（2026-11-12）
- D-8：品質目標はプロダクト UI 水準。比較対象 Reddit（情報構造）、Hacker News（密度と速度）、Linear（文字組みと状態）。全軸8点以上、最大5ラウンド（2026-11-12）
- D-2：対象は Web のみ。モバイル幅とデスクトップ幅に対応する（2026-11-12）。skills.config.json の platforms を web に変更
## Assumptions（仮定したこと。Decision として扱わない）
## Deferred（今回は決めないこと）

---

# 2026-11-24 見直し（Issue 004）

## Goal
要件文書の作成後、UI_GUIDELINES.md の基礎の節に AI の機能と決定済みの設計を入れる。ペルソナとコンセプトは変えない。

## Decision Areas
### AI の出力の見せ方
Status: resolved
Known: FR-A-6（AI コメントを区別）、FR-S-1、FR-T-1。使わない表現に「本文に重なる装飾」がある。

### 由来の付け替え
Status: resolved
Known: PSN-1 → OV-04, OV-51。PSN-2 → OV-04, OV-07。UI-1 → PSN-1, PSN-2, OV-04。UI-8 → OV-57。UI-9 → OV-58。

### 描画方式
Status: resolved
Known: NFR-2、ADR-2（hono/jsx/dom と Vite の SPA）。

## Decisions
- 2026-11-24：AI の出力は「AI」の文言と専用の印で控えめに区別し、文字組みは人の書いたものと同じにする。専用の背景色の面は使わない。

## Assumptions
- AI を人のように見せる表現は使わない（FR-A-6 から導いた）。
