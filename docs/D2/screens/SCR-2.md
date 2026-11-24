# SCR-2 詳細設計：コミュニティ

## 基本

| 項目 | 内容 |
|---|---|
| 要件 | FR-C-4, FR-C-5, FR-C-6, FR-C-8, FR-R-2, FR-R-4, FR-V-1, FR-M-8 |
| 実装ルート | `/c/:name`（固定データ：`/c/demo?state=default`） |
| 関わるシナリオ | FLW-5（参加の別経路） |

## 入口と出口

| 種類 | 画面 | きっかけ |
|---|---|---|
| 入口 | SCR-1 | コミュニティ名、サイドバーの参加中コミュニティを押す |
| 入口 | SCR-5 | コミュニティを押す |
| 入口 | SCR-3 | コミュニティ名を押す |
| 出口 | SCR-3 | 投稿を押す |
| 出口 | SCR-4 | 「投稿」を押す（コミュニティを選択済みで開く） |
| 出口 | SCR-1 | ブラウザの戻る、下部タブ・サイドバーの「ホーム」 |

## 領域

| data-ui | 名前 | 優先度 | 内容 | 部品 | 規則 | 理由 |
|---|---|---|---|---|---|---|
| SCR-2/header | ヘッダー | P1 | 戻る、コミュニティ名、デスクトップ幅では「投稿」 | CMP-7, CMP-1 | UI-12 | 場所と戻り方を示す（principles#jakob） |
| SCR-2/about | コミュニティの概要 | P1 | 名前、説明1行、参加者数、「参加」または「参加中」 | CMP-5 | UI-18 | 参加の判断に要る情報だけを先に示す（principles#progressive-disclosure） |
| SCR-2/sort | 並びの切り替え | P2 | 新着順（既定）、人気順 | CMP-6 | ― | SCR-1 と同じ操作にする（principles#jakob） |
| SCR-2/feed | 投稿の一覧 | P1 | SCR-1/feed と同じ投稿カード（コミュニティ名は出さない） | CMP-3, CMP-2, CMP-4, CMP-11, CMP-12 | UI-13, UI-14, UI-15, UI-16 | 一覧の読み方を画面間でそろえる（PSN-1） |
| SCR-2/sidebar | サイドバー | P1 | SCR-1/sidebar と同じ（デスクトップ幅のみ） | CMP-9 | UI-11 | 画面をまたいで同じ移動先を示す |
| SCR-2/tabbar | 下部タブ | P1 | SCR-1/tabbar と同じ（モバイル幅のみ） | CMP-8 | UI-10 | principles#thumb-zone |
| SCR-2/toast | トースト | P2 | 参加の失敗などの通知 | CMP-10 | UI-18 | principles#feedback |

表示しない：ルールやモデレーター（範囲外のため。UI-21）

ワイヤー（モバイル）：

```
┌────────────────────┐
│ [header] ← c/名前    │
│ [about] 説明1行       │
│  参加者 1,234 [参加]  │
│ [sort] 新着順|人気順   │
│ [feed] 投稿カード      │
│ [tabbar]             │
└────────────────────┘
```

## 状態

| 状態 | きっかけ（固定データの条件） | 表示の違い |
|---|---|---|
| default | 参加中、投稿10件 | about は「参加中」 |
| not-joined | 未参加 | about は「参加」を主要操作として示す |
| loading | 取得中 | about と feed に仮表示 |
| empty | 投稿が0件 | feed の代わりに説明と「最初の投稿をする」 |
| error | 取得に失敗した | feed の代わりにエラー文と「再読み込み」 |
| moderation-pending | 判定がまだの投稿がある | その投稿カードに未判定の印（UI-44） |
| leave-failed | 退会の送信に失敗した | 「参加中」に戻し、toast を表示 |
| join-failed | 参加の送信に失敗した | 「参加」に戻し、toast を表示 |

該当なし：入力エラー（入力がない画面のため）、極端なデータ（SCR-1 の long と同じ投稿カードで扱うため）

## 操作

| 操作 | 対象 | 反応 | 遷移先 | 動き |
|---|---|---|---|---|
| 押す | SCR-2/about の「参加」 | すぐ「参加中」に変わる | ― | duration-fast、ease-out |
| 押す | SCR-2/about の「参加中」 | すぐ「参加」に戻り、退会する（UI-46） | ― | duration-fast、ease-out |
| 押す | SCR-2/feed の投稿カード | 押下の表示 | SCR-3 | duration-page、ease-out（前進。UI-31） |
| 押す | SCR-2/feed の投票 | 弾んで色が変わり、数が変わる | ― | duration-bounce、ease-spring（UI-29） |
| 押す | SCR-2/header・SCR-2/tabbar の「投稿」 | 押下の表示 | SCR-4 | duration-page、下から出る（UI-31） |
| 戻る | SCR-2/header の戻る、ブラウザの戻る | ― | SCR-1 | duration-page、ease-in（後退。UI-31） |

## 文言

| 種類 | 場所 | 文言 |
|---|---|---|
| ラベル | SCR-2/feed | 判定待ち |
| 見出し | SCR-2/header | c/{コミュニティ名} |
| ボタン | SCR-2/about | 参加 / 参加中 |
| ラベル | SCR-2/about | 参加者 {N}人 |
| 空 | empty | まだ投稿がありません。最初の話題を立ててみましょう。 |
| ボタン | empty | 最初の投稿をする |
| エラー | error | コミュニティを読み込めませんでした。再読み込みしてください。 |
| ボタン | error | 再読み込み |
| トースト | join-failed | 参加できませんでした。もう一度お試しください。 |
| ラベル | SCR-2/about | 参加中（押すと退会） |
| トースト | leave-failed | 退会できませんでした。もう一度お試しください。 |
