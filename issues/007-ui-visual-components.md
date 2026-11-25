---
created_at: 2026-11-19
status: done
type: change
plan: []
requirements: [FR-A-6, FR-M-8, FR-C-5, FR-K-5]
ui: [UI-39, UI-40, UI-43, UI-44, UI-45, UI-46, UI-47, UI-48, UI-49, UI-50]
refs: [CMP-1, CMP-3, CMP-5, CMP-7, CMP-13, CMP-14, CMP-15, CMP-16, CMP-17, SCR-6]
fix_with: design-visual
requires: agent
---

# 007 部品とトークンに AI の表示と不足の状態を足す

起点：[spec-analyze external #4, #5, #7, #8, #10, #22](../docs/work/analyze/2026-11-19-external.md)

## Background

005 と 006 で画面に足した要素を、部品とトークンで表す必要がある。CMP-14 の `pending` は GLOSSARY の「未判定」と名前が衝突する（#22）。

## Dependencies

- 005、006

## Scope

`components/` と `design-tokens.json` を design-visual で直す。

## Out of scope

モック（008）。

## 差分

| 種別 | ID | 内容 | 文書 |
|---|---|---|---|
| MODIFIED | CMP-14 | AI コメントの変種。`author` を任意にする | components/CMP-14.md |
| MODIFIED | CMP-14 | 送信中の受け取る値の名前を `pending` から変える | components/CMP-14.md |
| MODIFIED | CMP-14 | 未判定の印、削除済みの表示 | components/CMP-14.md |
| MODIFIED | CMP-3 | 未判定の印 | components/CMP-3.md |
| MODIFIED | CMP-5 | 参加中から退会する振る舞いと文言（UI-46） | components/CMP-5.md |
| MODIFIED | CMP-13 | 文字数と上限の表示（UI-47） | components/CMP-13.md |
| ADDED | ― | 削除の確認（UI-45）を表す部品か、CMP-1 の変種 | components/ |
| MODIFIED | ― | SCR-6 の「部品」「動き」の列を埋める | screens/SCR-6.md |
| ADDED | CMP-N | 005 で必要になった部品（要約、タイトルの案、拒否の理由） | components/、UI_GUIDELINES.md 7節 |
| ADDED | ― | AI の出力を見分けるトークン | design-tokens.json |

## 影響範囲

検索した語：CMP-14、`pending`、CMP-3、CMP-5、`author`

| 場所 | 内容 | 対応 |
|---|---|---|
| docs/D2/components/CMP-3.md、CMP-5.md、CMP-14.md | 受け取る値、状態と変種 | 更新する |
| docs/D2/design-tokens.json | 色と印 | 更新する |
| docs/D2/UI_GUIDELINES.md 7節、8節 | 部品の一覧とトークンの方針 | 更新する（provider は design） |
| docs/D2/mock/assets/components.js | 部品の定義 | 008 で更新する |

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| docs/D2/API_SPEC.md | 部品の受け取る値と API の型がずれた場合に記録する | 不要（ずれた場合に更新） |

## Acceptance criteria

- [x] 差分が外部の文書に反映されている
- [x] `design_check.py ids` と `details` で ERROR がない（登録 `design_visual` の `check`（`all`）はモックの不足で失敗するため、Issue 008 で満たす）
- [x] `spec-analyze change` で CRITICAL と HIGH の指摘がない

## 実装メモ

- AI の印に色の役割 ai と ai.subtle を足した（2026-11-25 ユーザー決定）。判定待ちの印は無彩色の枠だけ。
- 新しい部品：CMP-15 AI の印、CMP-16 判定待ちの印、CMP-17 確認ダイアログ。CMP-1 に danger、CMP-14 に ai・own・moderation-pending・deleted を足し、pending を sending に改めた。
- 新しい規則：UI-48（ai の色は印だけ）、UI-49（AI の出力は動きなしで出す）、UI-50（ダイアログのフォーカス）。
- 検証：contrast NG 0件、`design_check.py ids`・`details` ERROR 0件、trace_check ERROR 0件、table-length 違反0件。`all` はモックの不足で失敗するため Issue 008 で満たす。
- 人の確認③で確認すること：CMP-17 の新設、CMP-1 の danger、sending への改名、「判定待ち」と「未判定」の文言。
- レビュー：`docs/work/reviews/2026-11-25-issue-007.md`（中3件、低6件。7件反映、2件は確認③へ）。spec-analyze：`docs/work/analyze/2026-11-25-change-007.md`（CRITICAL・HIGH 0件）。
