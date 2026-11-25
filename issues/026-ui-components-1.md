---
created_at: 2026-11-25
status: done
type: feature
plan: [W-18]
requirements: []
ui: [UI-5, UI-6, UI-7, UI-29, UI-37, UI-38]
refs: [CMP-1, CMP-2, CMP-3, CMP-4, CMP-5, CMP-6, CMP-7, CMP-8, CMP-9]
requires: agent
---

# 026 共通部品（1）と部品の見本ページ

元計画：[IMPLEMENTATION_PLAN.md W-18](../docs/D2/IMPLEMENTATION_PLAN.md#24-ui-の基盤)

## Background

IMPLEMENTATION_PLAN の W-18 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [025-ui-tokens](025-ui-tokens.md)

## Scope

- CMP-1 から CMP-9 を hono/jsx の部品にする
- 部品の見本ページ（開発のときだけ配信）

## Out of scope

- CMP-10 以降（027）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 各部品は `components/CMP-N.md` の受け取る値、状態と変種、アクセシビリティを満たす
- モックと同じ `data-ui` を付ける

## Acceptance criteria

- [x] 見本ページを `components.html` と `ui_diff.py` で照合し、差を直すか `waivers.md` に書いた
- [x] `npm test` が通る
- [x] `design_check.py all` の ERROR が0件

## Tests

- 自動テストなし。手動の確認は Acceptance criteria に書いた

## 実装メモ

- 部品は `apps/web/src/client/components/` の hono/jsx の関数。クラスはモックの `components.js` と同じ文字列にし、外側の要素に `data-ui="CMP-N"` を付ける。
- 操作（投票、参加、並び）は呼ぶ側の関数を受け取る。部品は状態の表示だけを持つ（投票の弾む動きを除く）。
- 見本ページは `apps/web/catalog.html`（`/catalog.html`）。`npm run dev -w @board/web` で開ける。ビルドには `BUILD_CATALOG=1` のときだけ入れる。
- モックとの照合：見本ページとモックの `components.html` を、CMP-1〜9 の section ごとにモバイル幅とデスクトップ幅で撮って比べた。違いは、CMP-1 の busy の回転する印の位置（撮った瞬間の角度）だけで、ほかはピクセル単位で一致した。`ui_diff.py` は画面（SCR）の照合の道具なので、部品は撮影で比べた。
- 文書に合わせて、モックにない次を実装した（見た目は変わらない）：CMP-6 の矢印キー、reduced-motion での拡大と縮小の停止、押せないリンク、投票の名前に数、サイドバーの未読の読み上げの順。
- CMP-16（判定待ちの印）は CMP-3 が使うため先に置いた。見本ページへの掲載は 027。
- モックと文書が違っていた点（CMP-3 のキー操作の順、CMP-2 の small の矢印の大きさ）は、2026-11-25 にユーザーの判断でモックに合わせ、CMP-3.md と CMP-2.md を直した。
- レビュー：`docs/work/reviews/2026-11-25-issue-026.md`
