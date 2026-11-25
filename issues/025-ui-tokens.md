---
created_at: 2026-11-25
status: done
type: feature
plan: [W-17]
requirements: []
ui: [UI-1, UI-2, UI-3, UI-8, UI-9, UI-22, UI-23, UI-24, UI-25, UI-26, UI-27, UI-28, UI-33, UI-34, UI-35, UI-36, UI-48]
requires: agent
---

# 025 トークンの CSS と UI の土台

元計画：[IMPLEMENTATION_PLAN.md W-17](../docs/D2/IMPLEMENTATION_PLAN.md#24-ui-の基盤)

## Background

IMPLEMENTATION_PLAN の W-17 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [012-web-worker](012-web-worker.md)

## Scope

- `design-tokens.json` から CSS を生成し、`apps/web` で使う（生成物を手で書き換えない）
- Tailwind v4、Noto Sans JP の2ウェイト、フォーカスの枠、reduced-motion

## Out of scope

- 部品（026、027）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 色、文字、余白、角丸、影、動きは、トークンから生成した CSS だけを使う

## Acceptance criteria

- [x] `tokens.py contrast` の NG が0件
- [x] CSS の生成が `npm` のスクリプトになっている
- [x] `npm test` が通る
- [x] `design_check.py all` の ERROR が0件

## Tests

- 自動テストなし。手動の確認は Acceptance criteria に書いた

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| ARCHITECTURE.md 11.5節 | web の `theme.css` はトークンから生成してコミットし、トークンを変えたら作り直す | 反映済み |

## 実装メモ

- `npm run tokens -w @board/web` が `tokens.py css` で `apps/web/src/client/styles/theme.css` を生成する（モックの `theme.css` と同じ生成器）。生成物はコミットし、ビルドは `.claude/` のスキルに依存しない。
- `app.css` は Tailwind v4 と `theme.css` を読み、モックの `input.css` と同じくフォーカスの枠（UI-35）と reduced-motion（UI-33）を置く。
- 書体は Noto Sans JP の400と700、`display=swap`（UI-36）。`body` の class はモックと同じ。
- Vite には `@tailwindcss/vite` を足した。
- 確認：`tokens.py contrast` の NG 0、`design_check all` の ERROR 0、`npm run build:dev` が通り、出力にトークンの変数が入る。
- レビュー：`docs/work/reviews/2026-11-25-issue-025.md`
