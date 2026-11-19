# Documentation Plan

`docs/D1/PROJECT_OVERVIEW.md` を基に、実装前に作る文書と順序を決める。

## 評価

| 観点 | 評価 | 根拠 |
|---|---|---|
| 規模 | 中 | 2つの Worker、D1、Workers AI、AI Gateway を2環境で扱う（OV-28, OV-29, OV-44） |
| 複雑性 | 中 | 機能は掲示板として標準的。AI の呼び出し、キャッシュ、ルートの設計が独自の論点になる |
| リスク | 中 | 課金とレート上限が全環境で共有される（OV-31, OV-32）。ルートの検証結果で設計が変わりうる（OV-41） |

## 作成する文書

| 順 | 文書 | 定義する ID | 作り方 | 選んだ理由 |
|---|---|---|---|---|
| 1 | `REQUIREMENTS.md` | `FR`、`NFR`、`AC` | document-interview | 機能の振る舞いと、AI Gateway で確認することを検証できる形にする |
| 2 | `GLOSSARY.md` | ― | document-interview（1 と同時） | 規模にかかわらず作る |
| 3 | `ARCHITECTURE.md` | `ADR` | document-interview | Worker の分割、環境分離、AI の呼び出しの責務を決める |
| 4 | `adr/` | `ADR` | document-interview（3 と並行） | 代替案のある判断を残す。対象は下の「ADR の候補」 |
| 5 | `DATA_DESIGN.md` | ― | document-interview | コミュニティ、投稿、コメント、投票、参加の関係を決める |
| 6 | `API_SPEC.md` | ― | document-interview | web の Worker と api の Worker の境界を決める |
| 7 | UI の文書とモック（外部の文書。下の表） | ― | spec-analyze `external` の指摘から変更 Issue を起票し、`fix_with` のスキルで直す | 既存の文書は要件なしで作られた。AI の機能の画面要素がない（OV-34） |
| 8 | `TEST_STRATEGY.md` | ― | document-interview | 要件とテストの対応を決める。AI Gateway の検証手順もここに含める |

モックの修正（design-revise）は 7 の後、実装計画（implementation-planning）は 8 の後に行う。

## 外部の文書

`docs/external-docs.json` に登録した。base のスキルでは直接編集せず、`fix_with` のスキルで直す。

| 登録名 | 役割 | 定義する ID | `fix_with` |
|---|---|---|---|
| `design_foundation` | `UI_GUIDELINES.md` の基礎（品質方針、ペルソナ、コンセプト、全体の規則） | `PSN`、`UI` | design-foundation |
| `design_structure` | `UX_STRUCTURE.md` と `screens/` | `FLW`、`SCR` | design-structure |
| `design_visual` | `design-tokens.json` と `components/` | `CMP` | design-visual |
| `design_mock` | `mock/` | ― | design-revise |

## 独立した文書にしないもの

| 関心事 | 含める先 | 理由 |
|---|---|---|
| Security Design | `ARCHITECTURE.md` | 認証は Cloudflare Access に任せる（OV-46）。api の Worker を公開しない判断だけが残る |
| Privacy Design | `ARCHITECTURE.md` | 個人情報の論点は、ゲートウェイのログに本文を残さないこと（OV-50）に限られる |
| Operations Design | `ARCHITECTURE.md` | 環境ごとの設定とデプロイ、ゲートウェイの設定の管理を1節にまとめる |
| Sync / State Design | 作らない | リアルタイム同期を要件にしない |
| AI Gateway の検証計画 | `TEST_STRATEGY.md` | 検証項目は要件（`NFR`、`AC`）として定義し、手順をテスト戦略で示す |

## ADR の候補

| 判断 | 対象 |
|---|---|
| フロントエンドとバックエンドを別の Worker にし、Service Binding でつなぐ | OV-44 |
| フロントエンドを Vite でビルドする SPA にする。UI ライブラリを決める | OV-45 |
| ゲートウェイを環境ごとに分け、Workers AI は共有する | OV-29, OV-31 |
| AI の呼び出しを1つのラッパーに集め、メタデータとキャッシュ方針を付ける | OV-16, OV-17, OV-19 |
| 本番のゲートウェイで本文を記録しない方法 | OV-50 |

## 検査

各文書の作成後に、`doc_check.py table-length` と `trace_check.py` を実行する。
文書がそろったら、spec-analyze を `docs` の段階で実行する。
