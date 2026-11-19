---
created_at: 2026-11-19
status: done
type: change
plan: []
requirements: [FR-M-6, FR-M-8, FR-A-3, FR-A-4, FR-A-9, NFR-4, NFR-9, NFR-15]
refs: [UI-8, UI-9, UI-21]
requires: human
---

# 003 要件の整合を取る（未決事項、未判定、範囲外、レスポンシブ）

起点：[spec-analyze external #11, #17, #18, #19, #20, #21, #23, #24](../docs/work/analyze/2026-11-19-external.md)

## Background

base の文書の間、または base と UI 文書の間で、上流に戻っていない決定がある。

## Dependencies

なし

## Scope

REQUIREMENTS、GLOSSARY、PROJECT_OVERVIEW を直す。

## Out of scope

UI 文書（004、006 で扱う）。

## Implementation notes

- 人の作業：Overview に範囲外の節を足すことの承認。
- エージェントの作業：上記以外のすべて。

## 差分

| 種別 | ID | 内容 | 文書 |
|---|---|---|---|
| ADDED | ― | 7節に、ルートで Workers AI のモデルを使えない場合は ADR-7 の方法をとり、C-16 の扱いを見直すことを書く（#11） | docs/D2/REQUIREMENTS.md |
| ADDED | ― | 7節に、ADR-8 の方法2を採った場合の NFR-4 の扱いを書く（#21） | docs/D2/REQUIREMENTS.md |
| MODIFIED | FR-M-6 | 非同期方式で保存した投稿とコメントは、判定が済むまで未判定とする（#19） | docs/D2/REQUIREMENTS.md |
| MODIFIED | ― | 未判定の定義を「判定の結果がまだない状態」に変える（#19） | docs/D2/GLOSSARY.md |
| ADDED | FR-A-9 | AI コメントの作成を始めたとき、システムは作成中であることを表示する（#20） | docs/D2/REQUIREMENTS.md |
| ADDED | NFR-15 | 画面はモバイル幅とデスクトップ幅の両方で使える（#23） | docs/D2/REQUIREMENTS.md |
| ADDED | ― | 範囲外に、日本語以外の表示、ダークモード、プロフィール、通知、検索を足す（#17） | docs/D2/REQUIREMENTS.md 3節 |
| ADDED | OV-52, OV-53, OV-54, OV-55, OV-56, OV-57, OV-58, OV-59 | 範囲外の節を足し、REQUIREMENTS の範囲外を写す（#18） | docs/D1/PROJECT_OVERVIEW.md |
| ADDED | ― | 「スレッド」を「投稿とそのコメントのまとまり」として定義し、投稿の言い換えから外す（#24） | docs/D2/GLOSSARY.md |

## 影響範囲

検索した語：未判定、`pending`、ADR-7、ADR-8、OV-05、範囲外、スレッド、`aiRequested`

| 場所 | 内容 | 対応 |
|---|---|---|
| docs/D2/REQUIREMENTS.md 3節、4節、5節、7節 | 範囲外、FR、NFR、未決事項 | 更新する |
| docs/D2/GLOSSARY.md | 未判定、スレッド | 更新する |
| docs/D1/PROJECT_OVERVIEW.md | 範囲外 | 更新する（承認済み） |
| docs/D2/ARCHITECTURE.md 4.1節、13節、14節 | 未判定の説明、対応表、上流への反映 | 更新する |
| docs/D2/DATA_DESIGN.md 4.1節 | `pending` の説明 | 更新しない（既に要件の変更後と同じ） |
| docs/D2/API_SPEC.md `aiRequested` | 作成中の表示 | 更新しない（FR-A-9 を参照に足すだけ） |

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| docs/D1/PROJECT_OVERVIEW.md | 範囲外の節（OV-52, OV-53, OV-54, OV-55, OV-56, OV-57, OV-58, OV-59）を書いた。2026-11-19 ユーザーが承認 | 反映済み |
| spec/CONCEPT.md C-16 | 検証でルートが使えないと分かったときに見直す。今は変えない | 不要 |
| docs/D1/PROJECT_OVERVIEW.md OV-34 | 「UI 文書を見直す」のまま。見直しは Issue 004〜008 で行う | 不要 |

## Acceptance criteria

- [x] 差分が正の文書に反映されている
- [x] 上流への反映がすべて「反映済み」または「不要」になっている
- [x] `spec-analyze change` で CRITICAL と HIGH の指摘がない

## 実装メモ

- 「未判定」は判定の待ちと失敗の両方を含む意味にし、由来を FR-M-6 に変えた。
- 作成中の表示（FR-A-9）は、画面を開き直すまで出す。
- Overview の範囲外の節（OV-52〜OV-59）は、2026-11-19 にユーザーが承認した。
- 文書だけの Issue のためテストはない。検証：`table-length` 違反0件（変更した文書）、`trace_check` ERROR 0件。
- レビュー：`docs/work/reviews/2026-11-19-issue-003.md`（中4件、低4件。すべて反映）。spec-analyze：`docs/work/analyze/2026-11-19-change-003.md`（CRITICAL・HIGH 0件）。
