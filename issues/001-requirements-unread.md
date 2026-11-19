---
created_at: 2026-11-19
status: done
type: change
plan: []
requirements: [FR-H-1, FR-P-3, FR-C-3]
refs: [PSN-1, FLW-1, SCR-1, SCR-3, UI-11, UI-14, UI-15, UI-16, CMP-3, CMP-4, CMP-9, CMP-14]
requires: agent
---

# 001 新着と既読を要件と設計に加える

起点：[spec-analyze external #6](../docs/work/analyze/2026-11-19-external.md)

## Background

- REQUIREMENTS は「新着と既読の管理」を範囲外にしたが、UI 文書はこれを中心に作られている（指摘 #6）。
- 2026-11-19、ユーザーが「UI 文書を正とし、要件へ加える」と決めた。

## Dependencies

なし

## Scope

- REQUIREMENTS、DATA_DESIGN、API_SPEC、GLOSSARY、ARCHITECTURE に、UI 文書の新着と既読の振る舞いを加える。
- 振る舞いは UI 文書（UI-11, UI-14, UI-15, UI-16、FLW-1、SCR-1、SCR-3）に合わせる。

## Out of scope

- UI 文書とモックの変更（UI 文書は既に新着と既読を持つ）。
- 実装。

## Implementation notes

- 既読は D1 に利用者と投稿ごとに持つ。前回の閲覧の日時から、新着コメントを求める。
- 投稿を開いたとき（`GET /api/posts/:id`）に既読にする。

## 差分

| 種別 | ID | 内容 | 文書 |
|---|---|---|---|
| MODIFIED | ― | 範囲外から「新着と既読の管理」を外す | docs/D2/REQUIREMENTS.md 3節 |
| ADDED | FR-R-1 | 利用者が投稿を開いたとき、システムはその投稿を既読にする | docs/D2/REQUIREMENTS.md |
| ADDED | FR-R-2 | システムは一覧で、未読の投稿に新着の印を付ける | docs/D2/REQUIREMENTS.md |
| ADDED | FR-R-3 | システムは前回の閲覧以降のコメントに新着の印を付ける | docs/D2/REQUIREMENTS.md |
| ADDED | FR-R-4 | システムは一覧の投稿に、新着コメントの数を表示する | docs/D2/REQUIREMENTS.md |
| ADDED | FR-R-5 | システムは参加中のコミュニティごとに、未読の投稿の数を表示する | docs/D2/REQUIREMENTS.md |
| ADDED | FR-R-6 | 利用者は投稿の詳細で、次の新着コメントへ移動できる | docs/D2/REQUIREMENTS.md |
| ADDED | FR-R-7 | 自分が作成した投稿とコメントは、自分には既読として扱う | docs/D2/REQUIREMENTS.md |
| ADDED | AC-17 | 投稿を開いた後に一覧へ戻ると、その投稿の新着の印が消える | docs/D2/REQUIREMENTS.md |
| ADDED | AC-18 | 投稿を再び開くと、前回の後に追加されたコメントにだけ新着の印が付く | docs/D2/REQUIREMENTS.md |
| ADDED | ― | 既読を記録するテーブル（利用者、投稿、最後に開いた日時） | docs/D2/DATA_DESIGN.md |
| MODIFIED | ― | `Post` に未読と新着コメント数、`Comment` に新着、`Community` に未読数を足す。`GET /api/me/communities` を足す | docs/D2/API_SPEC.md |
| ADDED | ― | 新着、既読、未読 | docs/D2/GLOSSARY.md |


## 影響範囲

検索した語：新着、既読、未読、FR-H-1、FR-P-3、`GET /api/posts/:id`

| 場所 | 内容 | 対応 |
|---|---|---|
| docs/D2/REQUIREMENTS.md 3節、8節 | 範囲外と上流への反映 | 更新する |
| docs/D2/DATA_DESIGN.md 1節、2節 | エンティティとスキーマ | 更新する |
| docs/D2/API_SPEC.md 2節、4節 | 型と `GET /api/posts/:id` の副作用 | 更新する |
| docs/D2/ARCHITECTURE.md 13節 | 要件との対応表 | 更新する |
| docs/D2/GLOSSARY.md | 用語 | 更新する |
| docs/D2/UX_STRUCTURE.md、screens/、components/ | 新着と既読の画面要素 | 更新しない（既に定義済み。由来の付け替えは 006） |
| docs/D1/PROJECT_OVERVIEW.md | 主要機能 | 更新する（OV-51） |

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| docs/D1/PROJECT_OVERVIEW.md | 主要機能に OV-51 を加え、OV-22（D1 の用途）に既読を足した | 反映済み |
| spec/CONCEPT.md | 変更なし（C-03 の掲示板の範囲に含まれる） | 不要 |

## Acceptance criteria

- [x] 差分が正の文書に反映されている
- [x] 上流への反映がすべて「反映済み」または「不要」になっている
- [x] `spec-analyze change` で CRITICAL と HIGH の指摘がない
- [x] この Issue で変えた文書について、`doc_check.py table-length` と `trace_check.py` で ERROR がない

## 実装メモ

- 未読は `post_reads` の行がないこと、新着コメントは `last_read_at` より後で自分以外が作成した表示中のコメントとした。
- 自分の投稿は作成時に既読にし、自分のコメントは新着の条件で除く（FR-R-7）。
- サイドバーの未読数のため `GET /api/me/communities` を足した。
- 文書だけの Issue のためテストはない。検証：`table-length` 違反0件（変更した文書）、`trace_check` の ERROR は後続の Issue で定義する5件だけ、`spec-analyze change` は CRITICAL・HIGH 0件。
- レビュー：`docs/work/reviews/2026-11-19-issue-001.md`。spec-analyze：`docs/work/analyze/2026-11-19-change-001.md`。
