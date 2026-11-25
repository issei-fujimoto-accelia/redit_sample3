# CMP-17 詳細設計：確認ダイアログ

## 基本

| 項目 | 内容 |
|---|---|
| 種類 | 部品 |
| 用途 | 取り消せない操作（投稿とコメントの削除）の前に1回だけ確認する |
| 使わない場面 | 取り消せる操作（UI-20、UI-46）。通知（CMP-10） |
| 使う画面 | SCR-3 |
| カスタム要素名（モック） | ui-confirm |

## 構成

| 部位 | data-ui | 差し込み口 | 内容 | 必須 |
|---|---|---|---|---|
| scrim | ― | ― | 後ろを暗くする幕（bg-scrim） | ○ |
| message | CMP-17/message | ― | 確認の文 | ○ |
| confirm | CMP-17/confirm | ― | 実行のボタン（CMP-1 の danger） | ○ |
| cancel | CMP-17/cancel | ― | やめるボタン（CMP-1 の secondary） | ○ |

## 受け取る値

| 名前 | 必須 | 既定値 | 選べる値 | 内容 |
|---|---|---|---|---|
| message | ○ | ― | 文字列 | 確認の文 |
| confirm-label | ○ | ― | 文字列 | 実行のボタンの文字 |
| cancel-label | ― | やめる | 文字列 | やめるボタンの文字 |
| open | ― | なし | 真偽 | 開いている |
| busy | ― | なし | 真偽 | 実行中。confirm を CMP-1 の busy にする |

## 状態と変種

| 種類 | 名前 | 見た目の違い（トークン名） | きっかけ |
|---|---|---|---|
| 状態 | closed | 表示しない | 既定 |
| 状態 | open | 画面中央（モバイル幅は下部）に bg-surface-raised、rounded-md、shadow-raised、z-dialog | open |
| 状態 | busy | confirm にスピナー。cancel は押せない | busy |

## 大きさと伸び縮み

| 項目 | 内容 |
|---|---|
| 最小の大きさ | ボタンは CMP-1 の md（UI-5） |
| 幅 | デスクトップ幅は max-w-sm（container.sm）、モバイル幅は画面幅 |
| 長い内容 | message は折り返す |

## 動き（任意）

| きっかけ | 変化 | トークン | reduced-motion のとき |
|---|---|---|---|
| 開く | 幕と本体が現れる | duration-base、ease-out（UI-32） | 不透明度だけ変える |
| 閉じる | 幕と本体が消える | duration-base、ease-in（UI-32） | 不透明度だけ変える |

## アクセシビリティ

| 項目 | 内容 |
|---|---|
| role | alertdialog。aria-modal="true"、aria-describedby に message |
| 名前 | message の文 |
| キー操作 | 開いたら cancel にフォーカス。Tab は中に閉じ込める。Esc で閉じる |
| 読み上げ | 閉じたら、開いたボタンにフォーカスを戻す（UI-50） |

## 規則と理由

| 規則 | 理由 |
|---|---|
| UI-45 | 取り消せない削除だけ確認を1回出す |
| UI-50 | フォーカスを閉じ込め、閉じたら戻す |
