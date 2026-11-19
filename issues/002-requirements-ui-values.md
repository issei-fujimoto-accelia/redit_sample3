---
created_at: 2026-11-19
status: doing
type: change
plan: []
requirements: [FR-K-3, NFR-14, FR-C-3]
refs: [SCR-2, SCR-3, SCR-4, SCR-5, CMP-14]
requires: agent
---

# 002 返信の深さ、タイトルの上限、コミュニティの数値を UI 文書に合わせる

起点：[spec-analyze external #7, #13, #14](../docs/work/analyze/2026-11-19-external.md)

## Background

- 2026-11-19、ユーザーが UI 文書に合わせると決めた。
  - 返信は5段まで（SCR-3、CMP-14、シグネチャー「色付きの深さの線」）
  - タイトルの上限は300字（SCR-4）
  - コミュニティの参加者数、今日の投稿数、参加者の多い順（SCR-2、SCR-5）

## Dependencies

なし

## Scope

REQUIREMENTS、DATA_DESIGN、API_SPEC、ARCHITECTURE を変える。

## Out of scope

UI 文書とモック。実装。

## Implementation notes

- 深さは、投稿へのコメントを1段とし、5段目への返信を受け付けない。
- 今日の投稿数は、日本時間の当日0時以降の投稿の数とする。

## 差分

| 種別 | ID | 内容 | 文書 |
|---|---|---|---|
| MODIFIED | FR-K-3 | システムは、深さが6段になるコメントを受け付けない | docs/D2/REQUIREMENTS.md |
| MODIFIED | FR-A-1, FR-A-2 | AI コメントは「@ai」を含むコメントへの返信にする。5段目なら同じ返信先にする | docs/D2/REQUIREMENTS.md |
| MODIFIED | AC-15 | 5段目のコメントに返信しようとすると、システムは受け付けない | docs/D2/REQUIREMENTS.md |
| ADDED | FR-C-8 | システムはコミュニティの参加者数を表示する | docs/D2/REQUIREMENTS.md |
| ADDED | FR-C-9 | システムはコミュニティの今日の投稿数を表示する | docs/D2/REQUIREMENTS.md |
| ADDED | FR-C-10 | システムはコミュニティの一覧を、参加者の多い順に表示する | docs/D2/REQUIREMENTS.md |
| MODIFIED | ― | `comments` に深さを持たせ、返信の検証を5段に変える | docs/D2/DATA_DESIGN.md 2節 |
| MODIFIED | ― | タイトルの上限を300字にする | docs/D2/DATA_DESIGN.md 3節 |
| MODIFIED | ― | `Community` に参加者数と今日の投稿数を足す。一覧の並びを参加者の多い順にする | docs/D2/API_SPEC.md |
| MODIFIED | ― | `invalid_parent` の条件を5段に変える。`replies` を入れ子にする | docs/D2/API_SPEC.md |

## 影響範囲

検索した語：FR-K-3、AC-15、`invalid_parent`、返信への返信、100字、名前の順、`parent_id`

| 場所 | 内容 | 対応 |
|---|---|---|
| docs/D2/REQUIREMENTS.md FR-K-3、AC-15、FR-A-1、FR-A-2 | 返信の深さと AI コメントの返信先 | 更新する |
| docs/D2/DATA_DESIGN.md 2節、3節 | `comments`、上限の表 | 更新する |
| docs/D2/API_SPEC.md 1.2節、2節、4節 | エラー、`Comment`、`Community`、一覧 | 更新する |
| docs/D2/ARCHITECTURE.md 13節 | 対応表 | 更新する |
| docs/D2/screens/SCR-4.md | タイトルの上限 | 更新しない（既に300字） |
| docs/D2/screens/SCR-2.md、SCR-5.md | 数値と並び | 更新しない（既に定義済み） |

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| spec/CONCEPT.md | 変更なし | 不要 |
| docs/D1/PROJECT_OVERVIEW.md OV-08 | 「返信できる」のまま。深さは要件で定める | 不要 |

## Acceptance criteria

- [ ] 差分が正の文書に反映されている
- [ ] 上流への反映がすべて「反映済み」または「不要」になっている
- [ ] `spec-analyze change` で CRITICAL と HIGH の指摘がない
