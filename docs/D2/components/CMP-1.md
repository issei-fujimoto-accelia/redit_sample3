# CMP-1 詳細設計：ボタン

## 基本

| 項目 | 内容 |
|---|---|
| 用途 | 画面の操作を示す。主要（投稿する、送信）、副次（再読み込み）、文字だけ（返信、破棄） |
| 使わない場面 | 投票（CMP-2）、参加（CMP-5）、並びの切り替え（CMP-6） |
| 使う画面 | SCR-1, SCR-2, SCR-3, SCR-4, SCR-5, SCR-6 |
| カスタム要素名（モック） | ui-button |

## 構成

| 部位 | data-ui | 内容 | 必須 |
|---|---|---|---|
| label | CMP-1/label | ボタンの文字。アイコンを伴うときは文字の左に横並びにする（ヘッダーの「投稿」） | ○ |
| spinner | ― | 処理中の印 | ― |

## 受け取る値

| 名前 | 必須 | 既定値 | 選べる値 | 内容 |
|---|---|---|---|---|
| variant | ― | primary | primary, secondary, text, danger | 見た目の強さ。danger は取り消せない操作だけ |
| size | ― | md | md, sm | md はタップ領域 min-h-11、sm はヘッダー内の min-h-9（周囲の余白で44×44を確保） |
| href | ― | なし | 文字列 | 指定するとリンクとして描く |
| disabled | ― | なし | 真偽 | 押せない |
| busy | ― | なし | 真偽 | 処理中 |

## 状態と変種

| 種類 | 名前 | 見た目の違い（トークン名） | きっかけ |
|---|---|---|---|
| 変種 | primary | bg-primary、text-on-primary、rounded-full | 既定 |
| 変種 | secondary | bg-surface-raised、text-ink、border-line、rounded-full | variant="secondary" |
| 変種 | text | 背景なし、text-primary | variant="text" |
| 変種 | danger | bg-danger、text-on-primary、rounded-full | variant="danger" |
| 変種 | small | min-h-9、px-4、text-sm | size="sm" |
| 状態 | hover | primary と danger は不透明度を下げる、secondary と text は bg-surface-subtle | ポインターを重ねる |
| 状態 | pressed | scale-95、duration-fast | 押している間 |
| 状態 | focus | outline（primary、2px） | キーボードでフォーカス |
| 状態 | disabled | opacity-50、カーソルは既定 | disabled |
| 状態 | busy | ラベルの前にスピナー。幅は変えない | busy |

## 大きさと伸び縮み

| 項目 | 内容 |
|---|---|
| 最小の大きさ | min-h-11、min-w-11（UI-5） |
| 幅 | 文字に合わせる。親が指定したときは親の幅に合わせる |
| 長い内容 | 1行。収まらなければ省略せず2行まで折り返す |

## 動き（任意）

| きっかけ | 変化 | トークン | reduced-motion のとき |
|---|---|---|---|
| 押下 | 縮小 | duration-fast、ease-out | 色だけ変える |

## アクセシビリティ

| 項目 | 内容 |
|---|---|
| role | button（href があれば link） |
| 名前 | ラベルの文字。アイコンだけの場合は aria-label |
| キー操作 | Enter、Space で押す |
| 読み上げ | busy のとき aria-busy="true"。disabled は disabled 属性で伝える |

## 規則と理由

| 規則 | 理由 |
|---|---|
| UI-5 | スマホで確実に押せる |
| UI-6 | 押した直後に見た目を変える |
| UI-26 | 丸みで「気軽」を出す |
| UI-35 | フォーカスを常に見せる |
