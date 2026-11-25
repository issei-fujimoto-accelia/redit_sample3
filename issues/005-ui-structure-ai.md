---
created_at: 2026-11-19
status: done
type: change
plan: []
requirements: [FR-M-5, FR-M-6, FR-M-8, FR-T-1, FR-T-2, FR-T-3, FR-S-1, FR-S-2, FR-A-1, FR-A-3, FR-A-6, FR-A-9]
ui: [UI-39, UI-40, UI-41, UI-42, UI-43, UI-44]
refs: [FLW-4, SCR-3, SCR-4, UI-21]
fix_with: design-structure
requires: human
---

# 005 画面に AI の機能を足す（要約、タイトル提案、AI コメント、モデレーション）

起点：[spec-analyze external #1, #2, #3, #4, #5](../docs/work/analyze/2026-11-19-external.md)

## Background

要件にある AI の機能が、UX_STRUCTURE と画面の詳細設計にない。

## Dependencies

- 004

## Scope

`UX_STRUCTURE.md`、`screens/SCR-1.md`、`SCR-2.md`、`SCR-3.md`、`SCR-4.md` を design-structure で直す。

## Out of scope

部品とトークン（007）。モック（008）。

## Implementation notes

- 判断はユーザーに一問ずつ確認する：要約の位置、タイトル提案の呼び出し方、AI コメントの見分け方、拒否の理由の文言、AI コメントにモデル名を出すか。
- 人の確認：design-structure の人の確認②（変更点だけ）を記録する。

## 差分

| 種別 | ID | 内容 | 文書 |
|---|---|---|---|
| MODIFIED | UI-21 | 「モデレーションは範囲外」を外す | UX_STRUCTURE.md |
| ADDED | ― | SCR-3 に要約の領域（読み込み中、表示、出さない）を足す | screens/SCR-3.md |
| ADDED | ― | SCR-3 に AI コメントの表示と「作成中」の状態を足す | screens/SCR-3.md |
| ADDED | ― | SCR-3 と SCR-4 に、拒否の理由の状態と文言を足す | screens/SCR-3.md、SCR-4.md |
| ADDED | ― | SCR-1、SCR-3 に未判定の印を足す | screens/SCR-1.md、SCR-3.md |
| MODIFIED | FLW-4 | タイトル提案の手順を足す | UX_STRUCTURE.md |
| ADDED | ― | SCR-4 にタイトル提案の領域と状態を足す | screens/SCR-4.md |
| ADDED | FLW-6 | コメントで AI に聞く | UX_STRUCTURE.md |
| MODIFIED | ― | SCR-2 の投稿カードにも未判定の印 | screens/SCR-2.md |

## 影響範囲

検索した語：モデレーション、send-failed、composer、SCR-3、SCR-4、FLW-4

| 場所 | 内容 | 対応 |
|---|---|---|
| docs/D2/UX_STRUCTURE.md 1節、4節、上流への反映 | FLW-4、UI-21 | 更新する |
| docs/D2/screens/SCR-3.md、SCR-4.md、SCR-1.md | 領域、状態、操作、文言 | 更新する |
| docs/D2/components/CMP-3.md、CMP-14.md | 未判定の印、AI コメント | 007 で更新する |
| docs/D2/mock/screens/SCR-1.html、SCR-3.html、SCR-4.html | 画面 | 008 で更新する |

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| docs/D2/REQUIREMENTS.md | 画面の判断で要件が変わる場合に記録する | 不要（変わった場合に更新） |

## Acceptance criteria

- [x] 差分が外部の文書に反映されている
- [x] `design_check.py ids` と `details` で ERROR がない（登録 `design_structure` の `check`（`all`）はモックの不足で失敗するため、Issue 008 で満たす）
- [x] 人の確認②が記録されている
- [x] `spec-analyze change` で CRITICAL と HIGH の指摘がない

## 実装メモ

- ユーザーの決定（2026-11-24）：要約は本文の下・コメントの上に自動表示、タイトル提案は「AI で提案」ボタン、AI コメントにモデル名を小さく表示。
- AI の作成中の表示は保存の応答（`aiRequested`）で出す。同期方式で拒否されたら先に追加したコメントを取り除く。
- 要約の失敗時に仮表示を消すことは UI-41 の例外として記録し、人の確認②で承認された。
- 検証：`design_check.py ids`、`details` は ERROR 0件。`trace_check` ERROR 0件。table-length 違反0件。登録の `check`（`all`）はモックの不足で失敗するため、Issue 008 で満たす。
- 人の確認②：2026-11-25 承認。
- レビュー：`docs/work/reviews/2026-11-24-issue-005.md`。spec-analyze：`docs/work/analyze/2026-11-24-change-005.md`（CRITICAL・HIGH 0件）。
