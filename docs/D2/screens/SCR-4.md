# SCR-4 詳細設計：投稿の作成

## 基本

| 項目 | 内容 |
|---|---|
| 要件 | 外部:docs/work/design/planning/design-foundation-state.md#Decisions（機能の基本セット） |
| 実装ルート | `/submit`（固定データ：`/submit?state=default`） |
| 関わるシナリオ | FLW-4（手順2〜5） |

## 入口と出口

| 種類 | 画面 | きっかけ |
|---|---|---|
| 入口 | SCR-1 | 下部タブ・ヘッダーの「投稿」 |
| 入口 | SCR-2 | 「投稿」（コミュニティを選択済み） |
| 出口 | SCR-3 | 「投稿する」（置き換え） |
| 出口 | SCR-1 | 「閉じる」、ブラウザの戻る（下書きを保つ） |
| 出口 | SCR-2 | 「閉じる」、ブラウザの戻る（SCR-2 から来た場合） |

## 領域

| data-ui | 名前 | 優先度 | 内容 | 部品 | 規則 | 理由 |
|---|---|---|---|---|---|---|
| SCR-4/header | ヘッダー | P1 | 「閉じる」、見出し、「投稿する」 | CMP-7, CMP-1 | UI-20 | 閉じても失わないので確認を出さない（principles#error-prevention） |
| SCR-4/community | コミュニティの選択 | P1 | 参加中コミュニティから選ぶ | CMP-13 | ― | 選択式で入力の誤りを防ぐ（principles#error-prevention） |
| SCR-4/title | タイトル | P1 | 入力欄、文字数（上限300字） | CMP-13 | ― | 話題を一目で伝える要素（PSN-2） |
| SCR-4/body | 本文 | P2 | 入力欄（任意） | CMP-13 | UI-2 | 本文は任意なので強さを下げる（principles#hierarchy） |
| SCR-4/draft | 下書きの表示 | P2 | 「下書きを復元しました」と「破棄」 | CMP-1 | UI-20 | 復元を知らせ、不要なら取り消せる（principles#feedback） |

表示しない：画像やリンクの添付（範囲外のため。UI-21）

ワイヤー（モバイル）：

```
┌────────────────────┐
│ [header] ✕ 投稿の作成 [投稿する]│
│ [draft] 下書きを復元… 破棄│
│ [community] c/選ぶ ▾  │
│ [title] タイトル  0/300│
│ [body] 本文（任意）     │
│                      │
└────────────────────┘
```

## 状態

| 状態 | きっかけ（固定データの条件） | 表示の違い |
|---|---|---|
| default | 空の入力、コミュニティ未選択 | 「投稿する」は押せない |
| prefilled | SCR-2 から開いた | community は選択済み |
| draft-restored | 下書きがある | draft を表示し、入力を復元 |
| ready | コミュニティとタイトルが入力済み | 「投稿する」を押せる |
| title-too-long | タイトルが300字を超えた | title の下に直し方、文字数を強調。「投稿する」は押せない |
| sending | 送信中 | 「投稿する」を押せなくし、送信中を示す |
| send-failed | 送信に失敗した | 入力を保ち、header の下にエラー文と「再試行」 |

該当なし：空（入力画面のため default が空にあたる）、読み込み中（固定の入力欄だけで取得がないため）

## 操作

| 操作 | 対象 | 反応 | 遷移先 | 動き |
|---|---|---|---|---|
| 選ぶ | SCR-4/community | 選んだコミュニティを表示 | ― | duration-fast、ease-out |
| 入力する | SCR-4/title・SCR-4/body | 文字数を更新し、下書きを保つ | ― | ― |
| 押す | SCR-4/header の「投稿する」 | sending に変わる | SCR-3 | duration-page（完了。UI-31） |
| 押す | SCR-4/header の「閉じる」 | 下書きを保って閉じる | SCR-1 | duration-page、下に戻る（UI-31） |
| 押す | SCR-4/draft の「破棄」 | 入力を空にする | ― | duration-fast、ease-out |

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
