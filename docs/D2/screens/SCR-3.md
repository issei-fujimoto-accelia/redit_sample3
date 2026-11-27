# SCR-3 詳細設計：投稿詳細

## 基本

| 項目 | 内容 |
|---|---|
| 要件 | FR-P-3, FR-P-4, FR-P-5, FR-V-1, FR-R-1, FR-A-8, FR-K-1, FR-K-2, FR-K-4, FR-K-5, FR-K-6, FR-R-3, FR-R-6, FR-S-1, FR-S-2, FR-A-1, FR-A-6, FR-A-9, FR-M-5, FR-M-8 |
| 実装ルート | `/c/:communityId/p/:id`（固定データ：`/c/demo/p/1?state=default`） |
| 関わるシナリオ | FLW-1（手順2）、FLW-3（手順1、2、3）、FLW-4（完了後）、FLW-6、FLW-8 |

## 入口と出口

| 種類 | 画面 | きっかけ |
|---|---|---|
| 入口 | SCR-1 | 投稿を押す |
| 入口 | SCR-2 | 投稿を押す |
| 入口 | SCR-4 | 「投稿する」（置き換え） |
| 出口 | SCR-1 | 戻る（SCR-1 から来た場合） |
| 出口 | SCR-2 | コミュニティ名を押す、戻る（SCR-2 から来た場合） |
| 出口 | SCR-1、SCR-2 | 投稿を削除した（来た一覧へ戻る） |

## 領域

| data-ui | 名前 | 優先度 | 内容 | 部品 | 規則 | 理由 |
|---|---|---|---|---|---|---|
| SCR-3/header | ヘッダー | P1 | 戻る、コミュニティ名 | CMP-7 | ― | 場所と戻り方を示す（principles#jakob） |
| SCR-3/post | 投稿 | P1 | コミュニティ名、作成者、経過時間、タイトル、本文、投票、コメント数、未判定の印、自分の投稿なら「削除」 | CMP-2, CMP-12, CMP-11, CMP-16, CMP-1, CMP-17 | UI-2, UI-3, UI-13, UI-44, UI-45 | 議論の起点を読み込む（PSN-1） |
| SCR-3/summary | AI の要約 | P1 | 「AI」の文言と印、「AI の要約」、要約の文。届くまで仮表示 | CMP-15, CMP-12 | UI-39, UI-40, UI-41, UI-42, UI-49 | 長い議論を読む前の手がかり（PSN-1、principles#progressive-disclosure） |
| SCR-3/new-jump | 次の新着へ | P1 | 新着コメント数と「次の新着へ」 | CMP-4, CMP-1 | UI-15 | 議論の続きだけを追う（PSN-1） |
| SCR-3/comments | コメントのツリー | P1 | コメント：作成者、経過時間、本文、投票、「返信」、自分のコメントなら「削除」、新着の印、未判定の印、深さの線。削除済みで返信のあるコメントは本文を伏せる。AI コメントは「AI」の印とモデル名。5段より深い返信は「続きの返信 N件」に畳む | CMP-14, CMP-2, CMP-4, CMP-15, CMP-16, CMP-1, CMP-17, CMP-11, CMP-12 | UI-2, UI-3, UI-4, UI-15, UI-39, UI-44 | 長い議論の関係を追う（PSN-1、principles#gestalt、principles#progressive-disclosure） |
| SCR-3/composer | コメント入力 | P1 | 投稿へのコメントの入力欄、文字数（上限2,000字）、「送信」。拒否の理由（CMP-11）。モバイル幅は下部固定、デスクトップ幅は投稿の直下 | CMP-13, CMP-1, CMP-11 | UI-17, UI-19, UI-43, UI-47 | 短いコメントを気軽に送る（PSN-1、principles#thumb-zone） |
| SCR-3/reply | 返信の入力 | P1 | 「返信」を押したコメントの直下に開く。入力欄、文字数、「やめる」「送信」。送信の失敗と拒否の理由 | CMP-13, CMP-1, CMP-11 | UI-17, UI-19, UI-43, UI-47 | どのコメントへの返信かを位置で示す（principles#gestalt） |
| SCR-3/toast | トースト | P2 | 投票の失敗などの通知 | CMP-10 | UI-18 | principles#feedback |

表示しない：下部タブ（コメント入力を下部に固定するため。戻るで一覧へ戻る）

ワイヤー（モバイル）：

```
┌────────────────────┐
│ [header] ← c/名前    │
│ [post] 作成者・3時間   │
│  タイトル             │
│  本文…               │
│  ▲ 128 ▼  💬 42      │
│ [summary] ◆AI AI の要約│
│  要約の文…            │
│ [new-jump] 新着5件 次へ│
│ [comments]           │
│ ┃ 名前・2時間         │
│ ┃ 本文…  ▲12 返信     │
│ ┃ ┃ 新着 名前・5分     │
│ ┃ ┃ 本文… @ai         │
│ ┃ ┃ ┃ ◆AI モデル名・1分 │
│ ┃ ┃ ┃ 返答…           │
│ ┃ [reply] 返信を書く…  │
│ ┃     やめる  送信     │
│ [composer]           │
│ [コメントを書く…][送信]│
└────────────────────┘
```

## 状態

| 状態 | きっかけ（固定データの条件） | 表示の違い |
|---|---|---|
| default | コメント12件、うち新着5件、最大深さ7（5段より深い2件を畳む）、AI コメント1件 | summary に要約を表示 |
| summary-loading | コメントが5件以上で、要約を取得中 | summary に仮表示。コメントの位置は動かさない（UI-41） |
| no-summary | コメントが5件未満 | summary を出さず、仮表示も出さない |
| summary-failed | 要約の取得に失敗した | 仮表示を消す（UI-42）。仮表示の高さだけコメントが上へ動く。UI-41 の例外 |
| ai-requested | コメントの保存の応答で、AI コメントの作成が始まった（`aiRequested`） | そのコメントの下に「AI が返信を作成中」を出す。AI の返信が届いたら、置き換えて返信として出す |
| ai-late | AI の返信が30秒で届かない | 作成中の代わりに、開き直すよう案内する |
| moderation-pending | 判定がまだの投稿かコメントがある | post か comments の該当箇所に未判定の印 |
| moderation-rejected | 同期方式で不適切と判定された | 先に追加したコメントを取り除き、入力を保つ。送った入力欄（composer か reply）の上に拒否の理由（UI-43） |
| comment-too-long | コメントが2,000字を超えた | composer に直し方、文字数を強調。「送信」は押せない |
| delete-confirm | 「削除」を押した | 確認を出す（UI-45） |
| deleted-comment | 返信のあるコメントが削除済み | 本文の代わりに「このコメントは削除されました」。返信は残す |
| delete-failed | 削除に失敗した | SCR-3 に留まり、表示を戻して toast を表示 |
| own | 自分の投稿かコメントがある | その投稿かコメントに「削除」を出す |
| loading | 取得中 | post と comments に仮表示 |
| no-comments | コメントが0件 | comments の代わりに「最初のコメントを書きましょう」。new-jump は出さない |
| no-new | 新着コメントが0件 | new-jump を出さない |
| replying | 「返信」を押した | そのコメントの直下に reply を開き、入力欄にフォーカス |
| sending | 送信中 | 「送信」を押せなくし、送信中を示す。reply は「やめる」も押せない（失敗したときに入力を保つため） |
| send-failed | 送信に失敗した | 送った入力欄（composer か reply）で入力を保ち、エラー文と「再試行」 |
| error | 投稿の取得に失敗した | post と comments の代わりにエラー文と「再読み込み」 |
| long | 本文が長い、深さ9のスレッド | 5段より深い返信を「続きの返信 N件」に畳む |
| vote-failed | 投票の送信に失敗した | 投票を元に戻し、toast を表示 |

権限による出し分け：「削除」は自分の投稿とコメントにだけ出す（own の状態）。

## 操作

| 操作 | 対象 | 反応 | 遷移先 | 動き |
|---|---|---|---|---|
| 押す | SCR-3/post・SCR-3/comments の投票 | 弾んで色が変わり、数が変わる | ― | duration-bounce、ease-spring（UI-29） |
| 押す | SCR-3/new-jump | 次の新着コメントへスクロールし、印を一度だけ示す | ― | スクロール後に duration-glow（UI-30） |
| 押す | SCR-3/comments の「返信」 | replying に変わる（直下に reply を開く） | ― | duration-base、ease-out（UI-32） |
| 押す | SCR-3/reply の「やめる」 | reply を閉じる | ― | duration-base、ease-in（UI-32） |
| 押す | SCR-3/comments の「続きの返信 N件」 | 畳んだ返信を開く | ― | duration-base、ease-out（UI-32） |
| 押す | SCR-3/composer・SCR-3/reply の「送信」 | 結果を待たずに追加し、一度だけ示す。reply は閉じる。応答で AI の作成が始まれば ai-requested | ― | 追加したコメントに duration-glow（UI-30） |
| 押す | SCR-3/post・SCR-3/comments の「削除」 | delete-confirm に変わる | ― | duration-base、ease-out（UI-32） |
| 押す | delete-confirm の「削除する」 | 投稿は応答を待ち、成功したら一覧へ戻る。コメントは結果を待たずに消すか本文を伏せる | SCR-1、SCR-2（投稿のとき） | duration-page、ease-in（投稿のとき） |
| 押す | SCR-3/header のコミュニティ名 | 押下の表示 | SCR-2 | duration-page、ease-out（前進。UI-31） |
| 戻る | SCR-3/header の戻る、ブラウザの戻る | 一覧のスクロール位置を復元 | SCR-1 | duration-page、ease-in（後退。UI-31） |

## 文言

| 種類 | 場所 | 文言 |
|---|---|---|
| ボタン | SCR-3/new-jump | 次の新着へ |
| ラベル | SCR-3/new-jump | 新着コメント {N}件 |
| ラベル | SCR-3/comments | 新着 |
| ボタン | SCR-3/comments | 返信 |
| ボタン | SCR-3/comments | 続きの返信 {N}件 |
| 入力欄 | SCR-3/composer | コメントを書く（@ai で AI に聞けます） |
| 入力欄 | SCR-3/reply | {名前} さんに返信（@ai で AI に聞けます） |
| 入力欄 | SCR-3/reply（AI コメントへ） | AI に返信 |
| ボタン | SCR-3/reply | やめる / 送信 |
| ボタン | SCR-3/composer | 送信 |
| 空 | no-comments | まだコメントはありません。最初のコメントを書きましょう。 |
| エラー | send-failed | 送信できませんでした。書いた内容は残っています。 |
| ボタン | send-failed | 再試行 |
| エラー | error | 投稿を読み込めませんでした。再読み込みしてください。 |
| ボタン | error | 再読み込み |
| トースト | SCR-3/toast | 投票できませんでした。もう一度お試しください。 |
| ボタン | SCR-3/post・SCR-3/comments | 削除 |
| 確認 | delete-confirm | 削除すると元に戻せません。削除しますか？ |
| ボタン | delete-confirm | 削除する / やめる |
| 案内 | deleted-comment | このコメントは削除されました |
| トースト | 投稿の削除後 | 投稿を削除しました |
| トースト | delete-failed | 削除できませんでした。もう一度お試しください。 |
| エラー | comment-too-long | コメントは2,000字以内にしてください（あと{N}字減らす） |
| 見出し | SCR-3/summary | AI の要約 |
| ラベル | SCR-3/summary・SCR-3/comments | AI |
| ラベル | SCR-3/post・SCR-3/comments | 判定待ち |
| 案内 | ai-requested | AI が返信を作成中です |
| 案内 | ai-late | AI の返信はまだ届いていません。少し後に開き直すと表示されます。 |
| エラー | moderation-rejected | この内容は送信できませんでした（{分類}）。書き直してもう一度送信できます。 |

{分類} はモデレーションの分類名を日本語にしたもので、対応表は実装で用意する。対応のない分類は、括弧ごと出さない。
