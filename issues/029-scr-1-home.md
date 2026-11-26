---
created_at: 2026-11-25
status: done
type: feature
plan: [W-20]
requirements: [FR-H-1, FR-H-2, FR-R-2, FR-R-4, FR-H-3, FR-V-1, FR-M-8]
ui: [UI-4, UI-13, UI-14, UI-44]
refs: [SCR-1, CMP-2, CMP-3, CMP-4, CMP-6, CMP-11, CMP-12, CMP-16, FLW-1, FLW-2]
requires: agent
---

# 029 SCR-1 ホーム

元計画：[IMPLEMENTATION_PLAN.md W-20](../docs/D2/IMPLEMENTATION_PLAN.md#25-画面)

## Background

IMPLEMENTATION_PLAN の W-20 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [028-spa-shell](028-spa-shell.md)
- [017-api-reads](017-api-reads.md)
- [019-api-votes](019-api-votes.md)
- [020-ai-moderation](020-ai-moderation.md)

## Scope

- SCR-1 の領域と状態（`screens/SCR-1.md`）

## Out of scope

- ほかの画面

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 手動の確認は、エージェントが固定データを撮影し `ui_diff.py` で照合して、結果をユーザーに見せる

- 実装メモ（2026-11-26）：`screens/Home.tsx`、一覧の共通の仕組み（`lib/postList.ts`：取得、前回の一覧の再利用、投票の楽観的な更新）、整形（`lib/format.ts`）、固定データ（`screens/fixtures/posts.ts`）。照合（ui_diff.py）は差0件、全状態をモックと画素で比べて差0。照合では default も固定データで開くため、`design.conformance.routes` を `/?state=default` にし、`fixtureState` は最後の `state` を使う
- ヘッダーの「投稿」のアイコンが文字の上に積まれるモックの不具合を、CMP-1.md → モック → 実装の順に直した（label を横並び）
- AC-17：戻ったときの取り直しで印が消えることを、API を差し替えた画面で確かめた。SCR-3（031）で投稿を読めたときに `markPostRead` を呼ぶと、取り直す前から消える
- self-check は Round 01 で不合格（[review.md](../docs/work/design/rounds/01/review.md)）。ユーザーの判断で、客観的な不具合（未読数の固定データ、長いコミュニティ名、文末の改行、投票数の幅、文言）だけを文書 → モック → 実装の順に直し、独自性などは見送った
- 続きの20件を一覧の末尾で自動で読み込む（ユーザーの判断。loading-more、more-error を SCR-1.md とモックに追加）。SCR-2（030）にも同じ仕組みを使う
- レビューは [2026-11-26-issue-029.md](../docs/work/reviews/2026-11-26-issue-029.md)

## Acceptance criteria

- [x] `screens/SCR-1.md` の各状態を、固定データ（`?state=`）で表示できる
- [x] モックと同じ要素に `data-ui` を付けている
- [x] `ui_diff.py` でモックと照合し、差を直すか `waivers.md` に書いた
- [x] design-review self-check で SCR-1 が合格する（不合格。ユーザーの判断で客観的な不具合だけ直して完了）
- [x] AC-17：投稿を開いた後に一覧へ戻ると、その投稿の新着の印が消える（画面で確かめる）
- [x] `npm test` が通る
- [x] `design_check.py all` の ERROR が0件

## Tests

- FR-H-1：システムはホームに、参加中のコミュニティの投稿を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-H-2：利用者はホームの投稿を新着順と人気順で並べ替えられる（手動。固定データと API の両方で表示を確かめる）
- FR-R-2：システムは一覧で、未読の投稿に新着の印を付ける（手動。固定データと API の両方で表示を確かめる）
- FR-R-4：システムは一覧の投稿に、新着コメントの数を表示する（手動。固定データと API の両方で表示を確かめる）
- FR-H-3：人気順のとき、システムはスコアの降順に並べ、同点は新しい順にする（手動。固定データと API の両方で表示を確かめる）
- FR-V-1：利用者は投稿とコメントに、上向きか下向きの投票ができる（手動。固定データと API の両方で表示を確かめる）
- FR-M-8：判定に失敗したとき、システムは投稿とコメントを受け付け、未判定の印を付ける（手動。固定データと API の両方で表示を確かめる）
