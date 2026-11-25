---
created_at: 2026-11-25
status: done
type: feature
plan: [W-13]
requirements: [FR-T-1, FR-T-3]
requires: human
---

# 021 タイトル提案の API

元計画：[IMPLEMENTATION_PLAN.md W-13](../docs/D2/IMPLEMENTATION_PLAN.md#23-ai-の機能)

## Background

IMPLEMENTATION_PLAN の W-13 を実装する。テストのレベルとファイルは TEST_STRATEGY 6節に従う。

## Dependencies

- [011-api-skeleton](011-api-skeleton.md)
- [014-gateway-verify](014-gateway-verify.md)

## Scope

- `POST /api/title-suggestions`

## Out of scope

- 画面（033）

## Implementation notes

- TDD で進める（失敗するテスト、最小の実装、通過）。
- 人：本物のモデルを1回呼び、応答の形を確かめる（課金される）

## Acceptance criteria

- [x] モデルの応答の形の確認を `docs/work/verify/` に記録した
- [x] `npm test` が通る

## Tests

- FR-T-1：投稿の作成中に利用者が求めたとき、システムは本文からタイトルの案を表示する
- FR-T-3：本文が空のとき、利用者はタイトル提案を求められない

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| ARCHITECTURE.md 7.2節 | タイトル提案の `ref` は呼び出しごとの ID | 反映済み |

## 実装メモ

- `POST /api/title-suggestions` は、本文を `title` 機能で AI に渡し、出力の最初の空でない行を案にする。引用符を除き、300字に収める。空なら null。
- 本文が空なら 400（AI を呼ばない）。AI が失敗したら `title: null`。
- API は案を1つ返す。モックの SCR-4 は案を2つ並べているので、033 で照合するときに扱いを決める。
- テスト：`title.test.ts`（FR-T-1、FR-T-3 の4件）
- レビュー：`docs/work/reviews/2026-11-25-issue-021.md`
- 人の確認：`docs/work/verify/2026-11-25-ai-features.md`（2026-11-25、ユーザー）
- 本物のモデル（llama-3.2-3b）は、タイトルの代わりに長い文と説明を返すことがあった。最初の行を300字に収めて返すが、案として長すぎる。プロンプトかモデルの見直しを 033 の画面の確認で判断する。
- 2026-11-25：ユーザーの判断で、プロンプトに「20字以内」と例を足した（応答が長い文になる問題への対応）。
