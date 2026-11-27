# CMP-14 詳細設計：コメント

## 基本

| 項目 | 内容 |
|---|---|
| 用途 | コメント1件を示し、深さを色付きの線で示す |
| 使わない場面 | 投稿の本文（SCR-3/post） |
| 使う画面 | SCR-3 |
| カスタム要素名（モック） | ui-comment |

## 構成

| 部位 | data-ui | 内容 | 必須 |
|---|---|---|---|
| rail | CMP-14/rail | 深さの線 | ○ |
| meta | CMP-14/meta | 新着の印、作成者か AI の印（CMP-15）、経過時間、判定待ちの印（CMP-16） | ○ |
| body | CMP-14/body | 本文 | ○ |
| actions | CMP-14/actions | 投票（CMP-2 の sm）、「返信」、自分のコメントなら「削除」 | ○ |
| ai-pending | CMP-14/ai-pending | AI の返信を作成中か、届いていないことの案内（CMP-15 と文） | ― |
| reply | ― | 返信の入力（画面が渡す。SCR-3/reply）。actions の下、返信の上に置く | ― |
| children | ― | 返信（入れ子の ui-comment） | ― |

## 受け取る値

| 名前 | 必須 | 既定値 | 選べる値 | 内容 |
|---|---|---|---|---|
| depth | ― | 1 | 1, 2, 3, 4, 5 | 深さ。5は5以降をまとめる |
| author | ― | なし | 文字列 | 作成者。ai と deleted のどちらでもないときは必須 |
| ai | ― | なし | 真偽 | AI コメント。meta に CMP-15 を出す |
| model | ― | なし | 文字列 | AI コメントを生成したモデル名（CMP-15 の model） |
| own | ― | なし | 真偽 | 自分のコメント。actions に「削除」を出す |
| moderation-pending | ― | なし | 真偽 | 判定待ち。meta に CMP-16 を出す |
| deleted | ― | なし | 真偽 | 削除済み。本文を伏せる |
| time | ○ | ― | 文字列 | 経過時間 |
| votes | ○ | ― | 文字列 | 投票の合計 |
| vote | ― | none | none, up, down | 自分の投票 |
| new | ― | なし | 真偽 | 新着 |
| glow | ― | なし | 真偽 | 新着へ移動した直後の光 |
| replying | ― | なし | 真偽 | 返信先になっている |
| sending | ― | なし | 真偽 | 送信中（自分の追加したコメント）。旧名 pending は GLOSSARY の「未判定」と重なるため改めた |
| more | ― | なし | 文字列 | 畳んだ返信の件数。渡すと「続きの返信 N件」 |
| ai-pending | ― | なし | waiting, late | AI の返信の待ち。waiting は作成中、late は届いていない案内 |

## 状態と変種

| 種類 | 名前 | 見た目の違い（トークン名） | きっかけ |
|---|---|---|---|
| 変種 | depth-1 | rail は border-heat | depth="1" |
| 変種 | depth-2 | rail は border-cool | depth="2" |
| 変種 | depth-3 | rail は border-depth-green | depth="3" |
| 変種 | depth-4 | rail は border-depth-amber | depth="4" |
| 変種 | depth-5 | rail は border-depth-gray | depth="5" |
| 状態 | default | 本文は text-base、max-w-measure | 既定 |
| 状態 | new | meta の先頭に CMP-4 | new |
| 状態 | glow | 背景 bg-heat-subtle から消えていく | glow |
| 状態 | replying | 背景 bg-surface-subtle、「返信」が text-primary bold | replying |
| 状態 | sending | 不透明度を下げ、経過時間の代わりに「送信中」 | sending |
| 変種 | ai | meta に CMP-15（model があれば with-model）。作成者の名前は出さない。本文は人と同じ文字組み（UI-40） | ai |
| 状態 | own | actions に「削除」（CMP-1 の text） | own |
| 状態 | moderation-pending | meta の末尾に CMP-16 | moderation-pending |
| 状態 | deleted | 本文の代わりに「このコメントは削除されました」を text-ink-muted で示す。投票、「返信」、「削除」は出さない | deleted |
| 状態 | collapsed | 子の代わりに「続きの返信 N件」（CMP-1 の text） | more |
| 状態 | ai-pending | actions の下に CMP-15 と案内の文（text-sm、text-ink-muted） | ai-pending |

## 大きさと伸び縮み

| 項目 | 内容 |
|---|---|
| 最小の大きさ | 幅は親に合わせる |
| 幅 | 深さごとに pl-3 ずつ字下げし、本文は max-w-measure |
| 長い内容 | 本文は省略せず折り返す。5段目以降は「続きの返信 N件」に畳む |

## 動き（任意）

| きっかけ | 変化 | トークン | reduced-motion のとき |
|---|---|---|---|
| 新着へ移動 | 背景の光が消えていく | duration-glow、ease-out | 同じ（色の変化だけのため） |
| 送信 | 追加されたコメントが一度光る | duration-glow、ease-out | 同じ |

## アクセシビリティ

| 項目 | 内容 |
|---|---|
| role | article。ツリーは入れ子の list で深さを伝える |
| 名前 | 「{作成者}のコメント」。AI コメントは「AI のコメント」、削除済みは「削除されたコメント」 |
| キー操作 | Tab で投票、返信の順に移る |
| 読み上げ | 新着は「新着」、深さは list の入れ子で伝える。線は aria-hidden。ai-pending は role="status" で、出たときと「届いていない」に変わったときに読む。AI の返信が届いたことは読み上げない（返信が list に加わる） |

## 規則と理由

| 規則 | 理由 |
|---|---|
| UI-2 | 本文は16px、行間1.7 |
| UI-3 | 1行は40字以内 |
| UI-15 | 新着コメントに印 |
| UI-30 | 新着へ移動したら一度だけ光る |
| UI-39 | AI コメントに「AI」の印を付ける |
| UI-40 | AI コメントは人と同じ文字組み |
| UI-44 | 判定待ちは内容を疑わない言い方で示す |
| UI-45 | 削除は確認を1回出す（CMP-17） |
