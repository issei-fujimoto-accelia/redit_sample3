# SCR-4 詳細設計：投稿の作成

## 基本

| 項目 | 内容 |
|---|---|
| 要件 | FR-P-1, FR-P-2, FR-T-1, FR-T-2, FR-T-3, FR-M-5, NFR-14 |
| 実装ルート | `/submit`（固定データ：`/submit?state=default`） |
| 関わるシナリオ | FLW-4（手順2、3、4、5） |

## 入口と出口

| 種類 | 画面 | きっかけ |
|---|---|---|
| 入口 | SCR-1 | 下部タブ・ヘッダーの「投稿」 |
| 入口 | SCR-2 | 「投稿」（コミュニティを選択済み） |
| 出口 | SCR-3 | 「投稿する」（置き換え） |
| 出口 | SCR-1 | 「閉じる」、ブラウザの戻る（下書きを保つ）。「閉じる」は来た画面へ戻る |
| 出口 | SCR-2 | 「閉じる」、ブラウザの戻る（SCR-2 から来た場合） |
| 出口 | SCR-5 | no-communities の「探す」 |

## 領域

| data-ui | 名前 | 優先度 | 内容 | 部品 | 規則 | 理由 |
|---|---|---|---|---|---|---|
| SCR-4/header | ヘッダー | P1 | 「閉じる」、見出し、「投稿する」 | CMP-7, CMP-1 | UI-20 | 閉じても失わないので確認を出さない（principles#error-prevention） |
| SCR-4/community | コミュニティの選択 | P1 | すべてのコミュニティから選ぶ。参加中を先頭に並べる（FR-P-2）。選択欄（CMP-13 の select）は下へ読み込めないため、100件まで読む。選んでおきたいコミュニティが一覧にないときは、それだけ取って加える（2026-11-27） | CMP-13, CMP-11, CMP-12 | ― | 選択式で入力の誤りを防ぐ（principles#error-prevention） |
| SCR-4/title | タイトル | P1 | 入力欄、文字数（上限300字） | CMP-13 | ― | 話題を一目で伝える要素（PSN-2） |
| SCR-4/title-suggest | タイトルの提案 | P2 | 「AI で提案」、案（「AI」の文言と印）。案は1件（API は1件を返す。2026-11-27）。画面独自の押せる行で、折り返して全文を示し、押すとタイトルに入る | CMP-1, CMP-15 | UI-39, UI-42, UI-49 | 入力を妨げない補助にする（PSN-2、principles#hick） |
| SCR-4/body | 本文 | P2 | 入力欄（任意）、文字数（上限5,000字） | CMP-13 | UI-2, UI-47 | 本文は任意なので強さを下げる（principles#hierarchy） |
| SCR-4/draft | 下書きの表示 | P2 | 「下書きを復元しました」と「破棄」 | CMP-1 | UI-20 | 復元を知らせ、不要なら取り消せる（principles#feedback） |

表示しない：画像やリンクの添付（要件にないため）

ワイヤー（モバイル）：

```
┌────────────────────┐
│ [header] ✕ 投稿の作成 [投稿する]│
│ [draft] 下書きを復元… 破棄│
│ [community] c/選ぶ ▾  │
│ [title] タイトル  0/300│
│ [title-suggest] AI で提案│
│ [body] 本文（任意）     │
│                      │
└────────────────────┘
```

## 状態

| 状態 | きっかけ（固定データの条件） | 表示の違い |
|---|---|---|
| default | 空の入力、コミュニティ未選択 | 「投稿する」は押せない |
| prefilled | SCR-2 から開いた | community は選択済み。下書きがあっても、投稿先は SCR-2 のコミュニティにする |
| draft-restored | 下書きがある | draft を表示し、入力を復元 |
| ready | コミュニティとタイトルが入力済み | 「投稿する」を押せる |
| title-too-long | タイトルが300字を超えた | title の下に直し方、文字数を強調。「投稿する」は押せない |
| sending | 送信中 | 「投稿する」を押せなくし、送信中を示す。成功したら下書きを消し、SCR-3 へ置き換えて移る |
| send-failed | 送信に失敗した | 入力を保ち、header の「投稿する」を「再試行」にし、header の下にエラー文 |
| suggest-disabled | 本文が空 | 「AI で提案」を押せない（FR-T-3） |
| suggesting | 提案を取得中 | 「AI で提案」を押せなくし、取得中を示す |
| suggested | 案が届いた | title-suggest に案を表示。押すとタイトルに入れ、案を消す（FR-T-2） |
| suggest-failed | 提案の取得に失敗した | 案を出さない。入力は続けられる（UI-42） |
| moderation-rejected | 同期方式で不適切と判定された | 入力を保ち、header の下に拒否の理由（UI-43） |
| communities-loading | 投稿先の一覧を取得中 | community に仮表示 |
| communities-error | 投稿先の一覧の取得に失敗した | community の下にエラー文と「再読み込み」 |
| no-communities | コミュニティが0件 | community の代わりに「コミュニティがありません。探す画面で作れます」 |
| body-too-long | 本文が5,000字を超えた | body の下に直し方、文字数を強調。「投稿する」は押せない |

該当なし：空（入力画面のため default が空にあたる）

## 操作

| 操作 | 対象 | 反応 | 遷移先 | 動き |
|---|---|---|---|---|
| 選ぶ | SCR-4/community | 選んだコミュニティを表示 | ― | duration-fast、ease-out |
| 入力する | SCR-4/title・SCR-4/body | 文字数を更新し、下書きを保つ | ― | ― |
| 押す | SCR-4/header の「投稿する」 | sending に変わる | SCR-3 | duration-page（完了。UI-31） |
| 押す | SCR-4/header の「閉じる」 | 下書きを保って閉じる | SCR-1 | duration-page、下に戻る（UI-31） |
| 押す | SCR-4/draft の「破棄」 | 入力を空にする | ― | duration-fast、ease-out |
| 押す | SCR-4/title-suggest の「AI で提案」 | suggesting に変わる | ― | ― |
| 押す | SCR-4/title-suggest の案 | タイトルに入れ、文字数を更新する | ― | duration-fast、ease-out |

## 文言

| 種類 | 場所 | 文言 |
|---|---|---|
| 見出し | SCR-4/header | 投稿の作成 |
| ボタン | SCR-4/header | 閉じる / 投稿する |
| 入力欄 | SCR-4/community | コミュニティを選ぶ |
| 入力欄 | SCR-4/title | タイトル |
| 入力欄 | SCR-4/body | 本文（任意） |
| 案内 | SCR-4/draft | 下書きを復元しました |
| ボタン | SCR-4/draft | 破棄 |
| エラー | title-too-long | タイトルは300字以内にしてください（あと{N}字減らす） |
| エラー | send-failed | 投稿できませんでした。書いた内容は残っています。 |
| ボタン | send-failed | 再試行 |
| ボタン | SCR-4/title-suggest | AI で提案 |
| ラベル | SCR-4/title-suggest | AI |
| 案内 | suggest-disabled | 本文を書くと、AI がタイトルを提案できます |
| エラー | moderation-rejected | この内容は投稿できませんでした（{分類}）。書き直してもう一度投稿できます。 |
| エラー | communities-error | コミュニティを読み込めませんでした。 |
| 案内 | no-communities | コミュニティがありません。探す画面で作れます |
| エラー | body-too-long | 本文は5,000字以内にしてください（あと{N}字減らす） |
