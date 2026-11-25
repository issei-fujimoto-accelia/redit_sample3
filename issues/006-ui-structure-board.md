---
created_at: 2026-11-19
status: done
type: change
plan: []
requirements: [FR-C-1, FR-C-5, FR-C-7, FR-P-2, FR-P-4, FR-K-4, FR-K-5, NFR-3, NFR-14]
refs: [SCR-2, SCR-3, SCR-4, SCR-5, UI-21]
fix_with: design-structure
requires: human
---

# 006 画面に掲示板の不足を足し、由来と用語を直す

起点：[spec-analyze external #8, #9, #10, #12, #13, #14, #16, #17, #24](../docs/work/analyze/2026-11-19-external.md)

## Background

削除、コミュニティの作成、退会が画面にない。画面の由来が FR を参照していない。

## Dependencies

- 001、002、003、004

## Scope

`UX_STRUCTURE.md` と `screens/` を design-structure で直す。

## Out of scope

AI の機能（005）。部品（007）。モック（008）。

## Implementation notes

- コミュニティの作成を、新しい画面にするか既存の画面の領域にするかは、ユーザーに確認する。
- SCR-5 の空の状態を足す（本番は初期データがないため）。
- SCR-4 の投稿先は、参加していないコミュニティも選べるようにする（FR-P-2）。
- 人の確認：design-structure の人の確認②を記録する。005 と同時に確認してよい。

## 差分

| 種別 | ID | 内容 | 文書 |
|---|---|---|---|
| ADDED | ― | 投稿とコメントの削除の操作と、削除済みの表示 | screens/SCR-3.md |
| ADDED | FLW-N | コミュニティを作る | UX_STRUCTURE.md |
| ADDED | ― | コミュニティの作成の画面か領域。名前の重複の表示 | UX_STRUCTURE.md、screens/ |
| ADDED | ― | SCR-5 の空の状態 | screens/SCR-5.md |
| ADDED | ― | SCR-2、SCR-5 の退会の操作と文言 | screens/SCR-2.md、SCR-5.md |
| MODIFIED | ― | SCR-4 の投稿先の選び方 | screens/SCR-4.md |
| ADDED | ― | SCR-3 と SCR-4 に、本文とコメントの文字数の上限の表示 | screens/SCR-3.md、SCR-4.md |
| MODIFIED | FLW-1〜FLW-5、SCR-1〜SCR-5 | 由来を FR に付け替える | UX_STRUCTURE.md、screens/ |
| MODIFIED | UI-21 | 由来を NFR-3 にする | UX_STRUCTURE.md |
| MODIFIED | ― | 「投稿者」「フィード」を GLOSSARY の用語に直す | UX_STRUCTURE.md、screens/ |

範囲表記は ID の規則に反するため、実施時は FLW-1, FLW-2, FLW-3, FLW-4, FLW-5 のように列挙する。

## 影響範囲

検索した語：削除、作成、退会、参加中、投稿者、フィード、`外部:docs/work`、SCR-5、FR-R（新着と既読の由来の付け替え）

| 場所 | 内容 | 対応 |
|---|---|---|
| docs/D2/UX_STRUCTURE.md | FLW、画面一覧、遷移、UI-21 | 更新する |
| docs/D2/screens/SCR-1.md〜SCR-5.md | 領域、状態、操作、文言、由来 | 更新する |
| docs/D2/components/CMP-5.md、CMP-14.md | 退会、削除済みの表示 | 007 で更新する |
| docs/D2/mock/ | 画面 | 008 で更新する |

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| docs/D2/REQUIREMENTS.md | 画面の判断で要件が変わる場合に記録する | 不要（変わった場合に更新） |

## Acceptance criteria

- [x] 差分が外部の文書に反映されている
- [x] `design_check.py ids` と `details` で ERROR がない（登録 `design_structure` の `check`（`all`）はモックの不足で失敗するため、Issue 008 で満たす）
- [x] 人の確認②が記録されている
- [x] `trace_check.py` の INFO から、FLW と SCR の `外部:` の由来がなくなっている
- [x] `spec-analyze change` で CRITICAL と HIGH の指摘がない

## 実装メモ

- コミュニティの作成は新しい画面 SCR-6（2026-11-24 ユーザー決定）。FLW-7（作る）、FLW-8（削除）を足した。
- 削除だけは確認を1回出す（UI-45）。退会は確認なし（UI-46）。文字数の上限は入力中に示す（UI-47）。
- FLW と SCR の由来を FR に付け替え、`外部:` の由来をなくした。UI-21 の由来を NFR-3 にし、範囲外の根拠を OV-54、OV-59 に直した。
- 検証：`design_check.py ids`、`details` は ERROR 0件。`trace_check` ERROR 0件。table-length 違反0件。登録の `check`（`all`）は Issue 008 で満たす。
- 人の確認②：2026-11-25 承認（Issue 005 と同時）。
- レビュー：`docs/work/reviews/2026-11-24-issue-006.md`。spec-analyze：`docs/work/analyze/2026-11-24-change-006.md`（CRITICAL・HIGH 0件）。
