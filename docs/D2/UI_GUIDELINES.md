# UI Guidelines

## 0. 文書の状態

| 項目 | 内容 |
|---|---|
| 対象プラットフォーム | web（モバイル幅とデスクトップ幅のレスポンシブ。NFR-15） |
| 入力 | `spec/CONCEPT.md`、`docs/D1/PROJECT_OVERVIEW.md`、`docs/D2/REQUIREMENTS.md`、`docs/D2/GLOSSARY.md` |
| 承認 | `docs/work/design/approvals.md` を参照 |

## 1. 品質方針の解釈（design-foundation）

| 項目 | 内容 |
|---|---|
| 品質目標 | 一級のプロダクト UI の水準（比較対象は5節） |
| この製品での到達の仕方 | 演出の量ではなく、投票と新着への即時の反応、スレッドの文字組み、状態の網羅で到達する。AI の出力は人の書いたものと見分けられ、読む流れを乱さない |
| 制約 | Web のみ。hono/jsx/dom と Vite で作る SPA で、クライアント JS を使う（NFR-2、ADR-2） |

### 使わない表現

| 表現 | 理由 |
|---|---|
| 本文やコメントに重なる装飾（背景画像、グラデーション、影の重ね） | PSN-1 の不満「スレッドの文字組みが読みにくい」を再発させるため |
| 投票や新着以外に付ける常時のアニメーション | 活気を出す場所を絞らないと「反応」が目立たなくなるため（principles#motion-purpose） |
| 色だけで既読と未読を区別する表示 | principles#color-meaning |
| 硬い業務アプリ風の灰色一色の画面 | 与えたくない印象「硬い、寂しい」に当たるため |
| AI の出力を囲む専用の背景色の面 | 使わない表現「本文やコメントに重なる装飾」と同じく、読む流れを乱すため（2026-11-24 決定） |
| AI を人のように見せる顔のアイコンや感情の表現 | 利用者が人の意見と AI の出力を取り違えるため（FR-A-6） |

## 2. ペルソナ（design-foundation）

判断が割れたときは PSN-1 を優先する。

### PSN-1：参加中コミュニティの新着を追い、議論を読み込む人
由来：OV-04, OV-51
| 項目 | 内容 |
|---|---|
| 属性 | 閲覧が中心で、投票と短いコメントをする。利用頻度と IT への慣れは未決 |
| 目的 | 参加中コミュニティの新着を見逃さない。深い議論を読み込む |
| 不満 | 既読と未読の区別がつかない。スレッドの文字組みが読みにくい |
| 利用状況 | スマートフォンと PC が半々。場所、片手か両手か、時間の余裕は未決 |
| デザインへの含意 | 未読と新着を、色に加えて印と文言で示す。本文とコメントは行の長さと行間を優先して組む。投票はどの幅でも1タップで届く位置に置く |

### PSN-2：話題を立てる人
由来：OV-04, OV-07
| 項目 | 内容 |
|---|---|
| 属性 | 投稿を作成する副ペルソナ。利用頻度と IT への慣れは未決 |
| 目的 | 話題を立て、反応を得る |
| 不満 | 未決（投稿の作成で何に困っているかを確認する必要がある） |
| 利用状況 | 未決（PSN-1 と同じ端末比率と仮定しない） |
| デザインへの含意 | 投稿の作成は全画面から1操作で開ける。投票とコメントの反応が作成者に見える |

## 3. コンセプト（design-foundation）

| 項目 | 内容 |
|---|---|
| コンセプト | 議論の熱が見えて、読みやすさは崩さない掲示板 |
| 与えたい印象 | 賑わい（投票数と新着の動きによって）、気軽（1タップの投票とコメントによって）、反応が速い（押した直後の弾む反応によって） |
| 与えたくない印象 | 硬い、寂しい |

### シグネチャー

| 要素 | 内容 | 理由 |
|---|---|---|
| 弾む投票 | 投票した瞬間に、矢印と数が短く弾んで色が変わる | 「反応が速い」を最も頻度の高い操作で示す（principles#feedback） |
| 新着の印 | 未読の投稿と新着コメントに、アクセント色の印と「新着」の文言を付ける | PSN-1 の不満「既読と未読の区別がつかない」を解く（principles#color-meaning） |
| 色付きの深さの線 | コメントの深さを、深さごとに色の違う縦線で示す | 長いスレッドで返信の関係を追いやすくする（principles#gestalt） |

## 4. 全体の規則（design-foundation）

| ID | 規則 | 理由 | 由来 |
|---|---|---|---|
| UI-1 | WCAG 2.2 AA に適合する | 誰が読んでも議論を追える状態を最低線にする（principles#contrast、principles#keyboard） | PSN-1, PSN-2, OV-04 |
| UI-2 | 本文とコメントの文字は16px以上、行間は1.7以上にする | PSN-1 は深い議論を読み込み、文字組みに不満を持つ | PSN-1 |
| UI-3 | 本文とコメントの1行は全角40字以内に収める | PC 幅で行が長くなると読み込みにくくなる（PSN-1） | PSN-1 |
| UI-4 | 未読と新着は、色に加えて印と文言で示す | principles#color-meaning、PSN-1 の不満 | PSN-1 |
| UI-5 | 押せる領域は44×44 CSS px 以上にする | スマホで投票を1タップで確実に押せるようにする（principles#target-size、PSN-1） | PSN-1 |
| UI-6 | 投票、送信などすべての操作は100ms 以内に見た目を変える | 与えたい印象「反応が速い」（principles#feedback） | PSN-1 |
| UI-7 | 動きは投票、新着、開閉、遷移に限り、reduced-motion では移動と拡大を止める | 活気を出す場所を絞る（principles#motion-purpose、principles#reduced-motion） | PSN-1 |
| UI-8 | 表示言語は日本語だけにする | 対象が日本語の利用者だけであるため | OV-57 |
| UI-9 | カラーモードはライトだけにする | ダークモードは今回の範囲外と決めたため | OV-58 |
| UI-39 | AI の出力（要約、タイトルの案、AI コメント）には「AI」の文言と専用の印を付ける | 人の意見と AI の出力を取り違えないようにする（principles#color-meaning）。2026-11-24 決定 | FR-A-6, FR-S-1, FR-T-1 |
| UI-40 | 要約と AI コメントの文字組みは、人の書いた本文とコメントと同じにする | 読む流れを乱さない（PSN-1、UI-2、UI-3） | PSN-1, FR-S-1, FR-A-6 |
| UI-41 | 後から届く AI の出力は、読んでいる本文やコメントの位置をずらさない場所に出す | 読み込み中に読んでいる位置を失わせない（principles#feedback、PSN-1） | PSN-1, FR-S-1, FR-A-3 |
| UI-42 | 要約、タイトルの案、AI コメントが失敗したときは、その欄を出さず、操作を止めない | AI 以外の機能を使い続けられるようにする（principles#error-prevention） | NFR-12, FR-S-2, FR-A-7 |
| UI-43 | モデレーションの拒否の理由は、責めない文言にし、直して出し直せることを示す | 拒否された人が直して出し直せるようにする（principles#error-prevention、PSN-2） | PSN-2, FR-M-5 |
| UI-44 | 未判定の印は、内容を疑う言い方をせず、判定がまだであることだけを示す | 未判定は公開済みで、利用者にとれる操作がない（principles#color-meaning） | PSN-1, FR-M-6, FR-M-8 |

## 5. 品質基準とセルフチェック（design-foundation）

| 項目 | 内容 |
|---|---|
| 評価軸 | 既定（design-review の `references/self-check.md`） |
| 合格点 | 全軸 8点以上 |
| 比較対象 | https://www.reddit.com/ （情報構造とナビゲーション）、https://news.ycombinator.com/ （一覧の密度と表示の速さ）、https://linear.app/ （文字組みと状態の表現） |
| 最大ラウンド数 | 5 |

## 6. デザイントークン（design-visual）

値は `docs/D2/design-tokens.json` にだけ書く。ここには方針と理由だけを書く。

| ID | 規則 | 理由 | 由来 |
|---|---|---|---|
| UI-22 | 画面の背景は surface、カードと入力欄は surface-raised に line-soft の縁を付ける | 暖色寄りの白で与えたくない印象「寂しい」を避け、影なしで面を分ける | PSN-1 |
| UI-23 | heat は上向き投票の選択中、新着の点、深さ1の線だけに使い、文字にするときは primary を使う | 熱の色を議論の熱だけに絞り、文字のコントラストは AA を守る（principles#contrast） | PSN-1 |
| UI-24 | 影（shadow-raised）はトーストと下部固定のコメント入力だけに付ける | 使わない表現「影の重ね」を避け、浮いている要素だけを示す（principles#hierarchy） | PSN-1 |
| UI-25 | 書体は font-sans（Noto Sans JP）の normal と bold の2つに限り、数は tabular-nums で組む | 端末をまたいで文字組みをそろえ、投票数が変わっても幅が揺れない（PSN-1） | PSN-1 |
| UI-26 | 角丸はカードと入力欄を rounded-md、ボタンと印を rounded-full にする | 丸みで与えたい印象「気軽」を出す | PSN-1 |
| UI-27 | 1つのまとまりの中は gap-1〜gap-3、まとまりの間は gap-4 以上にする | 関係する要素を近くに置き、カードの区切りを余白で示す（principles#gestalt） | PSN-1 |
| UI-48 | ai と ai-subtle は AI の印（CMP-15）にだけ使い、本文と見出しには使わない | AI の出力を見分ける手がかりを印に絞る（principles#color-meaning）。2026-11-25 決定 | PSN-1, FR-A-6 |
| UI-28 | 文字の強さは text-xl bold、text-lg bold、text-base normal、text-sm（text-ink-muted）の4段にする | 強さの段階を4段に抑える（principles#hierarchy） | PSN-1 |

## 7. 共通部品（design-visual）

| ID | 名前 | 用途 | 使う画面 | 理由 | 由来 |
|---|---|---|---|---|---|
| CMP-1 | ボタン | 画面の操作（主要、副次、文字だけ、取り消せない操作） | SCR-1, SCR-2, SCR-3, SCR-4, SCR-5, SCR-6 | 押下と処理中の見た目をそろえる（principles#feedback） | UI-5, UI-6 |
| CMP-2 | 投票 | 上向き・下向きの投票と数 | SCR-1, SCR-2, SCR-3 | シグネチャー「弾む投票」を一か所で定める（principles#feedback） | UI-13, UI-29 |
| CMP-3 | 投稿カード | 一覧の1件の投稿 | SCR-1, SCR-2 | 一覧の読み方を画面間でそろえる（principles#jakob） | UI-14, UI-15, SCR-1, SCR-2 |
| CMP-4 | 新着の印 | 未読の投稿と新着コメントの印 | SCR-1, SCR-2, SCR-3 | 色に加えて文言で示す（principles#color-meaning） | UI-4, UI-14, UI-15 |
| CMP-5 | 参加の切り替え | コミュニティへの参加、参加中の表示、退会 | SCR-2, SCR-5 | 結果を待たずに切り替える振る舞いをそろえる（principles#feedback） | UI-18, UI-46 |
| CMP-6 | 並びの切り替え | 新着順と人気順の切り替え | SCR-1, SCR-2 | 同じ操作を同じ形にする（principles#jakob） | SCR-1, SCR-2 |
| CMP-7 | アプリヘッダー | 見出し、戻る、投稿 | SCR-1, SCR-2, SCR-3, SCR-4, SCR-5, SCR-6 | 場所と戻り方を全画面で同じ位置に示す（principles#jakob） | UI-12 |
| CMP-8 | 下部タブ | モバイル幅の主な移動先 | SCR-1, SCR-2, SCR-5 | 片手で届く位置に移動先を置く（principles#thumb-zone） | UI-10, UI-12 |
| CMP-9 | サイドバー | デスクトップ幅の移動先と参加中コミュニティ | SCR-1, SCR-2, SCR-5 | 新着のある場所を一目で選ぶ（principles#recognition） | UI-11 |
| CMP-10 | トースト | 失敗などの一時的な通知 | SCR-1, SCR-2, SCR-3, SCR-5 | 表示を戻した理由を知らせる（principles#feedback） | UI-18 |
| CMP-11 | 状態の案内 | 空とエラーの説明と次の操作 | SCR-1, SCR-2, SCR-3, SCR-4, SCR-5 | 行き止まりを作らず次の操作を示す（principles#error-prevention） | SCR-1, SCR-2, SCR-3, SCR-5 |
| CMP-12 | 仮表示 | 読み込み中の形だけの表示 | SCR-1, SCR-2, SCR-3, SCR-4, SCR-5 | 読み込み中にレイアウトを動かさない（principles#feedback） | SCR-1, SCR-2, SCR-3, SCR-5 |
| CMP-13 | 入力欄 | 1行と複数行の文字入力、選択 | SCR-3, SCR-4, SCR-6 | ラベル、文字数、エラーの扱いをそろえる（principles#error-prevention） | UI-19, UI-20 |
| CMP-15 | AI の印 | AI の出力に付ける「AI」の文言と記号、モデル名 | SCR-3, SCR-4 | AI の出力の見分け方を一か所で定める（principles#color-meaning） | UI-39, UI-48 |
| CMP-16 | 判定待ちの印 | モデレーションの判定がまだの投稿とコメントの印 | SCR-1, SCR-2, SCR-3 | 判定待ちの示し方をそろえる（principles#recognition） | UI-44 |
| CMP-17 | 確認ダイアログ | 取り消せない操作の前の確認 | SCR-3 | フォーカスと読み上げの扱いを一か所で定める（principles#keyboard） | UI-45, UI-50 |
| CMP-14 | コメント | コメント1件と深さの線 | SCR-3 | シグネチャー「色付きの深さの線」と状態を定める（principles#gestalt） | UI-15, UI-17, SCR-3 |

部品ごとの詳細は `docs/D2/components/CMP-N.md` に書く。

## 8. 動き（design-visual）

| ID | 規則 | 理由 | 由来 |
|---|---|---|---|
| UI-29 | 投票を押したら、アイコンを duration-bounce と ease-spring で拡大して戻し、色と数を同時に変える | シグネチャー「弾む投票」で「反応が速い」を示す（principles#motion-purpose フィードバック） | PSN-1 |
| UI-30 | 新着コメントへ移動したら、その背景を heat-subtle から duration-glow で一度だけ消していく | 移動先を見失わせない（principles#motion-purpose 注意の誘導） | PSN-1 |
| UI-31 | 画面の遷移は duration-page とし、投稿の作成は下から出て下に戻る | 前進と空間の関係を示す（principles#motion-duration、principles#motion-purpose） | PSN-1, PSN-2 |
| UI-32 | 開閉とトーストは duration-base で、出現は ease-out、退出は ease-in にする | principles#motion-duration | PSN-1 |
| UI-49 | 要約、タイトルの案、AI コメントは、届いたときに動きを付けずに出す | 動きは投票、新着、開閉、遷移に限る（UI-7、principles#motion-purpose） | PSN-1, FR-S-1, FR-T-1, FR-A-3 |
| UI-33 | reduced-motion のときは拡大、移動、遷移を止め、色と不透明度の変化だけを残す | UI-7 を守る（principles#reduced-motion） | PSN-1 |

## 9. アクセシビリティと予算（design-visual）

| ID | 規則 | 理由 | 由来 |
|---|---|---|---|
| UI-34 | `$contrast` の組み合わせをすべて AA で満たし、tokens.py contrast の NG を0件にする | UI-1 を検査で保証する（principles#contrast） | PSN-1 |
| UI-35 | フォーカスは primary の2px の枠で示し、すべての部品で消さない | principles#keyboard | PSN-1 |
| UI-36 | Web フォントは Noto Sans JP の2ウェイトに限り、font-display: swap で本文の表示を待たせない | 書体をそろえつつ「反応が速い」を損なわない | PSN-1 |
| UI-38 | メタ情報のコミュニティ名のリンクは24×24 CSS px 以上（WCAG 2.2 2.5.8）とし、UI-5 の例外にする | 投稿カードは全体が詳細へのリンクで44px 以上あり、コミュニティへはサイドバーと詳細のヘッダーからも行ける。メタ行を44px にすると一覧の密度が下がる（PSN-1） | PSN-1 |
| UI-50 | 確認ダイアログは開いている間フォーカスを閉じ込め、Esc で閉じ、閉じたら元のボタンに戻す | principles#keyboard | PSN-2, FR-P-4, FR-K-4 |
| UI-37 | アイコンだけのボタンには aria-label を付け、投票数は「上向き投票、128」のように読み上げる | 見えない利用者にも数と状態を伝える（principles#recognition） | PSN-1 |

## 上流への反映

| 内容 | 影響する上流 | 状態 |
|---|---|---|
| 当初は要件文書なしでインタビューで決めた。要件文書の作成後、PSN と UI の由来を OV、FR、NFR に付け替えた（Issue 004） | OV-04, OV-07, OV-51, OV-57, OV-58 | 反映済み |
| 日本語のみ（UI-8）、ライトモードのみ（UI-9） | OV-57, OV-58 | 反映済み |
| AI の出力は「AI」の文言と専用の印で控えめに区別し、専用の背景色の面は使わない（UI-39、UI-40） | FR-A-6 | 不要（要件の範囲内の判断） |
