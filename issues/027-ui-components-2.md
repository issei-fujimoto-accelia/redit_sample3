---
created_at: 2026-11-25
status: done
type: feature
plan: [W-18]
requirements: []
ui: [UI-30, UI-32, UI-49, UI-50]
refs: [CMP-10, CMP-11, CMP-12, CMP-13, CMP-14, CMP-15, CMP-16, CMP-17]
requires: agent
---

# 027 共通部品（2）

元計画：[IMPLEMENTATION_PLAN.md W-18](../docs/D2/IMPLEMENTATION_PLAN.md#24-ui-の基盤)

## Background

IMPLEMENTATION_PLAN の W-18 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [026-ui-components-1](026-ui-components-1.md)

## Scope

- CMP-10 から CMP-17 を hono/jsx の部品にし、見本ページに加える

## Out of scope

- 画面

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- CMP-17 は開いている間フォーカスを閉じ込め、Esc で閉じ、閉じたら開いた要素へ戻す（UI-50）
- モックと同じ `data-ui` を付ける

## Acceptance criteria

- [x] 見本ページを `components.html` と `ui_diff.py` で照合し、差を直すか `waivers.md` に書いた
- [x] `npm test` が通る
- [x] `design_check.py all` の ERROR が0件

## Tests

- 自動テストなし。手動の確認は Acceptance criteria に書いた

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| components/CMP-13.md | textarea は3行で、超えたら中をスクロール（モックに合わせる） | 反映済み |
| components/CMP-12.md | 点滅は Tailwind の animate-pulse（モックに合わせる） | 反映済み |

## 実装メモ

- 部品：Toast（CMP-10）、StateMessage（11）、Skeleton（12）、TextField（13）、Comment（14）、AiBadge（15）、ConfirmDialog（17）。CMP-16 は 026 で作った。
- 見本ページに CMP-10〜17 を足した。モックの `components.html` と撮って比べ、違いは動き（点滅、回転）、1px の位置、モックのカタログ側の不具合（CMP-14 の3段目以降の入れ子が描かれない、新着の光がモックでは消える）だけだった。
- ConfirmDialog：開いたら「やめる」にフォーカス、Tab を中に閉じ込め、Esc で閉じ、閉じたら開いた要素へ戻す（UI-50）。キーは document で受ける。
- 出現の動きは `@starting-style`（Tailwind の `starting:`）。退出の動きは、表示を管理する 028 で行う。
- Comment の返信の操作はボタンにした（モックはリンク）。見た目は同じ。
- レビュー：`docs/work/reviews/2026-11-25-issue-027.md`
