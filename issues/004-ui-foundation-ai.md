---
created_at: 2026-11-19
status: done
type: change
plan: []
requirements: [FR-M-1, FR-T-1, FR-S-1, FR-A-1, FR-A-6, NFR-2, NFR-15]
refs: [PSN-1, PSN-2, UI-1, UI-8, UI-9]
fix_with: design-foundation
requires: human
---

# 004 UI の基礎に AI の機能と決定済みの設計を入れる

起点：[spec-analyze external #1, #15, #16, #23, #24](../docs/work/analyze/2026-11-19-external.md)

## Background

- UI_GUIDELINES の製品の範囲に AI の機能がなく、上流への反映で「機能は基本セット」としている（#1、CRITICAL）。
- 描画方式が「未決」のまま（#15）。PSN と UI-1, UI-8, UI-9 の由来が `docs/work/` を指している（#16）。
- ユーザーの方針：既存の UI 文書を正とし、AI の機能を追加する。

## Dependencies

- 001、002、003（由来に使う FR と NFR の ID が確定してから行う）

## Scope

`docs/D2/UI_GUIDELINES.md` の基礎の節（品質方針、ペルソナ、コンセプト、全体の規則、上流への反映）を design-foundation で直す。

## Out of scope

画面と部品の詳細設計（005、006、007）。モック（008）。

## Implementation notes

- 既存のペルソナ、コンセプト、シグネチャーは変えない。
- AI の出力（要約、タイトルの案、AI コメント、モデレーションの印）を、利用者の書いたものと見分けるための全体の規則を `UI-N` で足す。
- 人の確認：design-foundation の人の確認①（変更点だけ）を `approvals.md` に記録する。
- `UI_GUIDELINES.md` 103行の表のセルが81字で、`table-length` の違反になっている（Issue 001 のレビューで判明）。あわせて直す。

## 差分

| 種別 | ID | 内容 | 文書 |
|---|---|---|---|
| MODIFIED | ― | 製品の範囲に、モデレーション、タイトル提案、要約、AI コメントを入れる | UI_GUIDELINES.md 1節、上流への反映 |
| MODIFIED | ― | 描画方式を SPA（hono/jsx/dom と Vite）とする | UI_GUIDELINES.md 1節 |
| ADDED | UI-N | AI の出力を見分ける規則（印、文言、後から出る要素の扱い） | UI_GUIDELINES.md |
| MODIFIED | PSN-1, PSN-2 | 由来を OV と FR に付け替える | UI_GUIDELINES.md 2節 |
| MODIFIED | UI-1, UI-8, UI-9 | 由来を FR、NFR、OV-05 に付け替える | UI_GUIDELINES.md |
| MODIFIED | ― | 「投稿者」「フィード」を GLOSSARY の用語に直す | UI_GUIDELINES.md |

## 影響範囲

検索した語：基本セット、未決、描画方式、`外部:docs/work`、投稿者、フィード

| 場所 | 内容 | 対応 |
|---|---|---|
| docs/D2/UI_GUIDELINES.md 1節、2節、4節、上流への反映 | 範囲、描画方式、規則、由来、用語 | 更新する |
| docs/D2/UX_STRUCTURE.md | 範囲の記述 | 005 で更新する |
| docs/D2/mock/ | 注釈 | 008 で更新する |

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| spec/CONCEPT.md | 変更なし（C-04、C-18 に沿う） | 不要 |

## Acceptance criteria

- [x] 差分が外部の文書に反映されている
- [x] 登録 `design_foundation` の `check` が成功する
- [x] 人の確認①が `docs/work/design/approvals.md` に記録されている
- [x] `spec-analyze change` で CRITICAL と HIGH の指摘がない

## 実装メモ

- AI の出力は「AI」の文言と専用の印で控えめに区別し、専用の背景色の面は使わない（2026-11-24 ユーザー決定）。UI-39〜UI-44 を追加した。
- PSN と UI-1, UI-8, UI-9 の由来を OV と要件の ID に付け替えた。ペルソナとコンセプトの中身は変えていない。
- UI-28 の文言を短くし、table-length の違反を解消した。
- 検証：design_foundation の check（design_check all）は ERROR 0件。trace_check ERROR 0件。table-length 違反0件。
- 人の確認①：2026-11-24 承認（`docs/work/design/approvals.md`）。
- レビュー：`docs/work/reviews/2026-11-24-issue-004.md`（高1件は承認で解消、中4件と低1件は反映）。spec-analyze：`docs/work/analyze/2026-11-24-change-004.md`（CRITICAL・HIGH 0件）。
