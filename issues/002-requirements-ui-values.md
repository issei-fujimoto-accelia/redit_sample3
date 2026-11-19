---
created_at: 2026-11-19
status: done
type: change
plan: []
requirements: [FR-K-3, FR-K-6, FR-A-1, FR-A-2, NFR-14, FR-C-3, FR-C-8, FR-C-9, FR-C-10]
refs: [SCR-2, SCR-3, SCR-4, SCR-5, CMP-14]
requires: agent
---

# 002 返信の深さ、タイトルの上限、コミュニティの数値を UI 文書に合わせる

起点：[spec-analyze external #7, #13, #14](../docs/work/analyze/2026-11-19-external.md)

## Background

- 2026-11-19、ユーザーが UI 文書に合わせると決めた。
  - 返信の深さは UI 文書に合わせる（SCR-3、CMP-14、シグネチャー「色付きの深さの線」）
- 起票時は「5段まで」としたが、UI 文書は深さの上限を持たず、5段目以降を畳んで表示する（SCR-3 の long、CMP-14 の depth）。レビューの指摘で判明したため、深さの上限を設けないことにした
  - タイトルの上限は300字（SCR-4）
  - コミュニティの参加者数、今日の投稿数、参加者の多い順（SCR-2、SCR-5）

## Dependencies

なし

## Scope

REQUIREMENTS、DATA_DESIGN、API_SPEC、ARCHITECTURE を変える。

## Out of scope

UI 文書とモック。実装。

## Implementation notes

- 深さは、投稿へのコメントを1段とする。上限は設けず、5段目以降の畳み方は UI 文書に従う。
- 今日の投稿数は、日本時間の当日0時以降の投稿の数とする。

## 差分

| 種別 | ID | 内容 | 文書 |
|---|---|---|---|
| REMOVED | FR-K-3 | 返信への返信を受け付けない（廃止） | docs/D2/REQUIREMENTS.md |
| ADDED | FR-K-6 | 利用者は、どの深さのコメントにも返信を作成できる | docs/D2/REQUIREMENTS.md |
| MODIFIED | FR-A-1 | AI コメントは「@ai」を含むコメントへの返信にする | docs/D2/REQUIREMENTS.md |
| REMOVED | FR-A-2 | 返信への AI コメントの返信先（廃止。FR-K-6 で不要） | docs/D2/REQUIREMENTS.md |
| REMOVED | AC-15 | 返信への返信を受け付けない（廃止） | docs/D2/REQUIREMENTS.md |
| ADDED | AC-19 | 深さ8のコメントに返信でき、表示される | docs/D2/REQUIREMENTS.md |
| ADDED | FR-C-8 | システムはコミュニティの参加者数を表示する（由来 OV-48） | docs/D2/REQUIREMENTS.md |
| ADDED | FR-C-9 | システムはコミュニティの今日の投稿数を表示する（由来 OV-07） | docs/D2/REQUIREMENTS.md |
| ADDED | FR-C-10 | システムはコミュニティの一覧を、参加者の多い順に表示する | docs/D2/REQUIREMENTS.md |
| MODIFIED | ― | `comments` に深さ（上限なし）を持たせ、返信先の検証を同じ投稿のコメントに限る | docs/D2/DATA_DESIGN.md 2節 |
| MODIFIED | ― | タイトルの上限を300字にする | docs/D2/DATA_DESIGN.md 3節 |
| MODIFIED | ― | `Community` に参加者数と今日の投稿数を足す。一覧の並びを参加者の多い順にする | docs/D2/API_SPEC.md |
| MODIFIED | ― | `invalid_parent` の条件を「返信先が同じ投稿のコメントでない」に変える。`replies` を上限なく入れ子にする | docs/D2/API_SPEC.md |

## 影響範囲

検索した語：FR-K-3、AC-15、`invalid_parent`、返信への返信、100字、名前の順、`parent_id`

| 場所 | 内容 | 対応 |
|---|---|---|
| docs/D2/REQUIREMENTS.md FR-K-3、AC-15、FR-A-1、FR-A-2 | 返信の深さと AI コメントの返信先 | 更新する |
| docs/D2/DATA_DESIGN.md 2節、3節 | `comments`、上限の表 | 更新する |
| docs/D2/API_SPEC.md 1.2節、2節、4節 | エラー、`Comment`、`Community`、一覧 | 更新する |
| docs/D2/ARCHITECTURE.md 13節 | 対応表 | 更新する |
| docs/D2/screens/SCR-4.md | タイトルの上限 | 更新しない（既に300字） |
| docs/D2/screens/SCR-3.md、components/CMP-14.md | 深さと畳み方 | 更新しない（既に上限なし、5段目以降を畳む） |
| issues/005-ui-structure-ai.md | requirements の FR-A-2 | 更新する（廃止のため外す） |
| docs/D2/screens/SCR-2.md、SCR-5.md | 数値と並び | 更新しない（既に定義済み） |

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| spec/CONCEPT.md | 変更なし | 不要 |
| docs/D1/PROJECT_OVERVIEW.md OV-08 | 「返信できる」のまま。深さは要件で定める | 不要 |
| docs/D1/PROJECT_OVERVIEW.md | FR-C-8, FR-C-9, FR-C-10 は OV-07、OV-48 の詳細として由来を付けた | 不要 |

## Acceptance criteria

- [x] 差分が正の文書に反映されている
- [x] 上流への反映がすべて「反映済み」または「不要」になっている
- [x] `spec-analyze change` で CRITICAL と HIGH の指摘がない

## 実装メモ

- 起票時の「5段まで」は、UI 文書の読み違いだった。UI 文書は深さの上限を持たず、5段目以降を「続きの返信 N件」に畳む。これに合わせ、深さの上限を設けないことにした（FR-K-3 と FR-A-2 を廃止、FR-K-6 を追加）。
- 今日の投稿数は日本時間の当日0時から数える。参加者数と今日の投稿数は列に持たず、取得のたびに集計する。
- 文書だけの Issue のためテストはない。検証：`table-length` 違反0件（変更した文書）、`trace_check` の ERROR は Issue 003 で定義する2件だけ。
- レビュー：`docs/work/reviews/2026-11-19-issue-002.md`（高1件、中2件、低3件。すべて反映）。spec-analyze：`docs/work/analyze/2026-11-19-change-002.md`（HIGH 1件はレビュー #1 と同じで、反映済み）。
