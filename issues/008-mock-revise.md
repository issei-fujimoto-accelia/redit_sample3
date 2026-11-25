---
created_at: 2026-11-19
status: created
type: change
plan: []
requirements: [FR-M-5, FR-M-8, FR-T-1, FR-S-1, FR-A-6, FR-C-1, FR-C-5, FR-P-4, FR-K-4]
ui: [UI-39, UI-41, UI-44, UI-45, UI-46, UI-47, UI-48, UI-49, UI-50]
refs: [SCR-1, SCR-2, SCR-3, SCR-4, SCR-5, SCR-6, CMP-1, CMP-3, CMP-5, CMP-14, CMP-15, CMP-16, CMP-17]
fix_with: design-revise
requires: human
---

# 008 モックに UI 文書の変更を反映し、人が確認する

起点：004、005、006、007 の差分

## Background

承認済み（2026-11-12）のモックを、変更した UI 文書に合わせる。承認後の変更のため、変更 Issue として design-revise で行う。

## Dependencies

- 007

## Scope

`docs/D2/mock/` を design-revise のラウンド（R-01 から）で直す。人の確認③まで行う。

## Out of scope

実装。

## Implementation notes

- R-01 の指摘は、004〜007 の差分とする。前後のスクリーンショットを撮って比べる。
- 人の作業：モックを FLW の順に操作して確認し、指摘を出す。指摘があれば次のラウンドで直す（文書 → トークン → モック）。
- 完成したら、人の確認③を `approvals.md` に記録する。
- 確認③で、Issue 007 の仮定（CMP-17 の新設、CMP-1 の danger、CMP-14 の pending から sending への改名）と、「判定待ち」と「未判定」のどちらの文言にするかを確認する。
- ラウンドの「上流への反映」に要件や設計の変更が出たら、base の変更 Issue を起票する。

## 差分

004〜007 の差分を、モックの画面と部品に反映する。

## 影響範囲

`python3 .claude/skills/design-revise/scripts/impact.py --root . --git` の結果を R-01 の記録に貼る。

## 上流への反映

| 文書 | 反映内容 | 状態 |
|---|---|---|
| base の文書 | ラウンドで出たものを変更 Issue にする | 不要（出た場合に起票） |

## Acceptance criteria

- [ ] `design_check all` の ERROR が0件、コントラストの NG が0件、`shoot.py` のページのエラーが0件
- [ ] 各ラウンドの記録（`docs/work/design/revisions/R-NN.md`）がそろっている
- [ ] 人の確認③が `approvals.md` に記録されている
