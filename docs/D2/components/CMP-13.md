# CMP-13 詳細設計：入力欄

## 基本

| 項目 | 内容 |
|---|---|
| 用途 | 1行と複数行の文字入力、一覧からの選択 |
| 使わない場面 | 並びの切り替え（CMP-6） |
| 使う画面 | SCR-3, SCR-4, SCR-6 |
| カスタム要素名（モック） | ui-text-field |

## 構成

| 部位 | data-ui | 内容 | 必須 |
|---|---|---|---|
| label | CMP-13/label | ラベル（見えるか、見えない文字） | ○ |
| control | CMP-13/control | 入力欄 | ○ |
| counter | CMP-13/counter | 文字数 | ― |
| message | CMP-13/message | エラーの直し方 | ― |

## 受け取る値

| 名前 | 必須 | 既定値 | 選べる値 | 内容 |
|---|---|---|---|---|
| label | ○ | ― | 文字列 | ラベル |
| kind | ― | text | text, textarea, select | 入力の種類 |
| placeholder | ― | なし | 文字列 | 入力前の案内 |
| value | ― | なし | 文字列 | 入力済みの値 |
| max | ― | なし | 数 | 上限の文字数。渡すと counter を出す |
| count | ― | なし | 文字列 | 表示する文字数 |
| error | ― | なし | 文字列 | エラーの文 |
| hide-label | ― | なし | 真偽 | ラベルを見えない文字にする |
| readonly | ― | なし | 真偽 | 読み取り専用 |

## 状態と変種

| 種類 | 名前 | 見た目の違い（トークン名） | きっかけ |
|---|---|---|---|
| 変種 | text | 1行、bg-surface-raised、border-line、rounded-md | 既定 |
| 変種 | textarea | 複数行。高さは3行で、超えたら中をスクロールする（利用者が広げられる） | kind="textarea" |
| 変種 | select | 右端に「▾」 | kind="select" |
| 状態 | empty | placeholder を text-ink-muted で示す | 値なし |
| 状態 | filled | 値を text-ink で示す | value |
| 状態 | focus | border-primary と outline（primary、2px） | フォーカス |
| 状態 | error | border-danger、message に text-danger の文と警告のアイコン、counter を text-danger | error |
| 状態 | readonly | bg-surface-subtle、枠なし | readonly |
| 状態 | with-counter | 右下に「N/上限」を tabular-nums で示す | max |

## 大きさと伸び縮み

| 項目 | 内容 |
|---|---|
| 最小の大きさ | min-h-11（UI-5）。文字は text-base（iOS の拡大を防ぐ） |
| 幅 | 親に合わせる |
| 長い内容 | 1行は横に流す。複数行は高さを伸ばす |

## 動き（任意）

| きっかけ | 変化 | トークン | reduced-motion のとき |
|---|---|---|---|
| フォーカス | 枠の色が変わる | duration-fast、ease-out | 同じ（色の変化だけのため） |

## アクセシビリティ

| 項目 | 内容 |
|---|---|
| role | textbox（textarea は aria-multiline）、select は combobox |
| 名前 | label 要素で入力欄に結び付ける |
| キー操作 | Tab で移る |
| 読み上げ | エラーは aria-invalid と aria-describedby で message を読む |

## 規則と理由

| 規則 | 理由 |
|---|---|
| UI-2 | 入力の文字も16px |
| UI-19 | 送信に失敗しても入力を保つ |
| UI-4 | エラーは色に加えてアイコンと文 |
| UI-47 | 入力中に字数と上限を示し、超えたら送信できなくする |
