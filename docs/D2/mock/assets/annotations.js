// 自動生成（mock_index.py）。直接編集しない。
window.MOCK_ANNOTATIONS = {
 "PSN-1": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "見出し": "PSN-1：参加中コミュニティの新着を追い、議論を読み込む人"
  }
 },
 "PSN-2": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "見出し": "PSN-2：話題を立てる人"
  }
 },
 "UI-1": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-1",
   "規則": "WCAG 2.2 AA に適合する",
   "理由": "誰が読んでも議論を追える状態を最低線にする（principles#contrast、principles#keyboard）",
   "由来": "PSN-1, PSN-2, OV-04"
  }
 },
 "UI-2": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-2",
   "規則": "本文とコメントの文字は16px以上、行間は1.7以上にする",
   "理由": "PSN-1 は深い議論を読み込み、文字組みに不満を持つ",
   "由来": "PSN-1"
  }
 },
 "UI-3": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-3",
   "規則": "本文とコメントの1行は全角40字以内に収める",
   "理由": "PC 幅で行が長くなると読み込みにくくなる（PSN-1）",
   "由来": "PSN-1"
  }
 },
 "UI-4": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-4",
   "規則": "未読と新着は、色に加えて印と文言で示す",
   "理由": "principles#color-meaning、PSN-1 の不満",
   "由来": "PSN-1"
  }
 },
 "UI-5": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-5",
   "規則": "押せる領域は44×44 CSS px 以上にする",
   "理由": "スマホで投票を1タップで確実に押せるようにする（principles#target-size、PSN-1）",
   "由来": "PSN-1"
  }
 },
 "UI-6": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-6",
   "規則": "投票、送信などすべての操作は100ms 以内に見た目を変える",
   "理由": "与えたい印象「反応が速い」（principles#feedback）",
   "由来": "PSN-1"
  }
 },
 "UI-7": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-7",
   "規則": "動きは投票、新着、開閉、遷移に限り、reduced-motion では移動と拡大を止める",
   "理由": "活気を出す場所を絞る（principles#motion-purpose、principles#reduced-motion）",
   "由来": "PSN-1"
  }
 },
 "UI-8": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-8",
   "規則": "表示言語は日本語だけにする",
   "理由": "対象が日本語の利用者だけであるため",
   "由来": "OV-57"
  }
 },
 "UI-9": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-9",
   "規則": "カラーモードはライトだけにする",
   "理由": "ダークモードは今回の範囲外と決めたため",
   "由来": "OV-58"
  }
 },
 "UI-39": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-39",
   "規則": "AI の出力（要約、タイトルの案、AI コメント）には「AI」の文言と専用の印を付ける",
   "理由": "人の意見と AI の出力を取り違えないようにする（principles#color-meaning）。2026-11-24 決定",
   "由来": "FR-A-6, FR-S-1, FR-T-1"
  }
 },
 "UI-40": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-40",
   "規則": "要約と AI コメントの文字組みは、人の書いた本文とコメントと同じにする",
   "理由": "読む流れを乱さない（PSN-1、UI-2、UI-3）",
   "由来": "PSN-1, FR-S-1, FR-A-6"
  }
 },
 "UI-41": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-41",
   "規則": "後から届く AI の出力は、読んでいる本文やコメントの位置をずらさない場所に出す",
   "理由": "読み込み中に読んでいる位置を失わせない（principles#feedback、PSN-1）",
   "由来": "PSN-1, FR-S-1, FR-A-3"
  }
 },
 "UI-42": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-42",
   "規則": "要約、タイトルの案、AI コメントが失敗したときは、その欄を出さず、操作を止めない",
   "理由": "AI 以外の機能を使い続けられるようにする（principles#error-prevention）",
   "由来": "NFR-12, FR-S-2, FR-A-7"
  }
 },
 "UI-43": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-43",
   "規則": "モデレーションの拒否の理由は、責めない文言にし、直して出し直せることを示す",
   "理由": "拒否された人が直して出し直せるようにする（principles#error-prevention、PSN-2）",
   "由来": "PSN-2, FR-M-5"
  }
 },
 "UI-44": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-44",
   "規則": "未判定の印は、内容を疑う言い方をせず、判定がまだであることだけを示す",
   "理由": "未判定は公開済みで、利用者にとれる操作がない（principles#color-meaning）",
   "由来": "PSN-1, FR-M-6, FR-M-8"
  }
 },
 "UI-22": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-22",
   "規則": "画面の背景は surface、カードと入力欄は surface-raised に line-soft の縁を付ける",
   "理由": "暖色寄りの白で与えたくない印象「寂しい」を避け、影なしで面を分ける",
   "由来": "PSN-1"
  }
 },
 "UI-23": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-23",
   "規則": "heat は上向き投票の選択中、新着の点、深さ1の線だけに使い、文字にするときは primary を使う",
   "理由": "熱の色を議論の熱だけに絞り、文字のコントラストは AA を守る（principles#contrast）",
   "由来": "PSN-1"
  }
 },
 "UI-24": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-24",
   "規則": "影（shadow-raised）はトーストと下部固定のコメント入力だけに付ける",
   "理由": "使わない表現「影の重ね」を避け、浮いている要素だけを示す（principles#hierarchy）",
   "由来": "PSN-1"
  }
 },
 "UI-25": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-25",
   "規則": "書体は font-sans（Noto Sans JP）の normal と bold の2つに限り、数は tabular-nums で組む",
   "理由": "端末をまたいで文字組みをそろえ、投票数が変わっても幅が揺れない（PSN-1）",
   "由来": "PSN-1"
  }
 },
 "UI-26": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-26",
   "規則": "角丸はカードと入力欄を rounded-md、ボタンと印を rounded-full にする",
   "理由": "丸みで与えたい印象「気軽」を出す",
   "由来": "PSN-1"
  }
 },
 "UI-27": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-27",
   "規則": "1つのまとまりの中は gap-1〜gap-3、まとまりの間は gap-4 以上にする",
   "理由": "関係する要素を近くに置き、カードの区切りを余白で示す（principles#gestalt）",
   "由来": "PSN-1"
  }
 },
 "UI-48": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-48",
   "規則": "ai と ai-subtle は AI の印（CMP-15）にだけ使い、本文と見出しには使わない",
   "理由": "AI の出力を見分ける手がかりを印に絞る（principles#color-meaning）。2026-11-25 決定",
   "由来": "PSN-1, FR-A-6"
  }
 },
 "UI-28": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-28",
   "規則": "文字の強さは text-xl bold、text-lg bold、text-base normal、text-sm（text-ink-muted）の4段にする",
   "理由": "強さの段階を4段に抑える（principles#hierarchy）",
   "由来": "PSN-1"
  }
 },
 "CMP-1": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-1",
   "名前": "ボタン",
   "用途": "画面の操作（主要、副次、文字だけ、取り消せない操作）",
   "使う画面": "SCR-1, SCR-2, SCR-3, SCR-4, SCR-5, SCR-6",
   "理由": "押下と処理中の見た目をそろえる（principles#feedback）",
   "由来": "UI-5, UI-6"
  }
 },
 "CMP-2": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-2",
   "名前": "投票",
   "用途": "上向き・下向きの投票と数",
   "使う画面": "SCR-1, SCR-2, SCR-3",
   "理由": "シグネチャー「弾む投票」を一か所で定める（principles#feedback）",
   "由来": "UI-13, UI-29"
  }
 },
 "CMP-3": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-3",
   "名前": "投稿カード",
   "用途": "一覧の1件の投稿",
   "使う画面": "SCR-1, SCR-2",
   "理由": "一覧の読み方を画面間でそろえる（principles#jakob）",
   "由来": "UI-14, UI-15, SCR-1, SCR-2"
  }
 },
 "CMP-4": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-4",
   "名前": "新着の印",
   "用途": "未読の投稿と新着コメントの印",
   "使う画面": "SCR-1, SCR-2, SCR-3",
   "理由": "色に加えて文言で示す（principles#color-meaning）",
   "由来": "UI-4, UI-14, UI-15"
  }
 },
 "CMP-5": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-5",
   "名前": "参加の切り替え",
   "用途": "コミュニティへの参加、参加中の表示、退会",
   "使う画面": "SCR-2, SCR-5",
   "理由": "結果を待たずに切り替える振る舞いをそろえる（principles#feedback）",
   "由来": "UI-18, UI-46"
  }
 },
 "CMP-6": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-6",
   "名前": "並びの切り替え",
   "用途": "新着順と人気順の切り替え",
   "使う画面": "SCR-1, SCR-2",
   "理由": "同じ操作を同じ形にする（principles#jakob）",
   "由来": "SCR-1, SCR-2"
  }
 },
 "CMP-7": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-7",
   "名前": "アプリヘッダー",
   "用途": "見出し、戻る、投稿",
   "使う画面": "SCR-1, SCR-2, SCR-3, SCR-4, SCR-5, SCR-6",
   "理由": "場所と戻り方を全画面で同じ位置に示す（principles#jakob）",
   "由来": "UI-12"
  }
 },
 "CMP-8": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-8",
   "名前": "下部タブ",
   "用途": "モバイル幅の主な移動先",
   "使う画面": "SCR-1, SCR-2, SCR-5",
   "理由": "片手で届く位置に移動先を置く（principles#thumb-zone）",
   "由来": "UI-10, UI-12"
  }
 },
 "CMP-9": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-9",
   "名前": "サイドバー",
   "用途": "デスクトップ幅の移動先と参加中コミュニティ",
   "使う画面": "SCR-1, SCR-2, SCR-5",
   "理由": "新着のある場所を一目で選ぶ（principles#recognition）",
   "由来": "UI-11"
  }
 },
 "CMP-10": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-10",
   "名前": "トースト",
   "用途": "失敗などの一時的な通知",
   "使う画面": "SCR-1, SCR-2, SCR-3, SCR-5",
   "理由": "表示を戻した理由を知らせる（principles#feedback）",
   "由来": "UI-18"
  }
 },
 "CMP-11": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-11",
   "名前": "状態の案内",
   "用途": "空とエラーの説明と次の操作",
   "使う画面": "SCR-1, SCR-2, SCR-3, SCR-4, SCR-5",
   "理由": "行き止まりを作らず次の操作を示す（principles#error-prevention）",
   "由来": "SCR-1, SCR-2, SCR-3, SCR-5"
  }
 },
 "CMP-12": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-12",
   "名前": "仮表示",
   "用途": "読み込み中の形だけの表示",
   "使う画面": "SCR-1, SCR-2, SCR-3, SCR-4, SCR-5",
   "理由": "読み込み中にレイアウトを動かさない（principles#feedback）",
   "由来": "SCR-1, SCR-2, SCR-3, SCR-5"
  }
 },
 "CMP-13": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-13",
   "名前": "入力欄",
   "用途": "1行と複数行の文字入力、選択",
   "使う画面": "SCR-3, SCR-4, SCR-6",
   "理由": "ラベル、文字数、エラーの扱いをそろえる（principles#error-prevention）",
   "由来": "UI-19, UI-20"
  }
 },
 "CMP-15": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-15",
   "名前": "AI の印",
   "用途": "AI の出力に付ける「AI」の文言と記号、モデル名",
   "使う画面": "SCR-3, SCR-4",
   "理由": "AI の出力の見分け方を一か所で定める（principles#color-meaning）",
   "由来": "UI-39, UI-48"
  }
 },
 "CMP-16": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-16",
   "名前": "判定待ちの印",
   "用途": "モデレーションの判定がまだの投稿とコメントの印",
   "使う画面": "SCR-1, SCR-2, SCR-3",
   "理由": "判定待ちの示し方をそろえる（principles#recognition）",
   "由来": "UI-44"
  }
 },
 "CMP-17": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-17",
   "名前": "確認ダイアログ",
   "用途": "取り消せない操作の前の確認",
   "使う画面": "SCR-3",
   "理由": "フォーカスと読み上げの扱いを一か所で定める（principles#keyboard）",
   "由来": "UI-45, UI-50"
  }
 },
 "CMP-14": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "CMP-14",
   "名前": "コメント",
   "用途": "コメント1件と深さの線",
   "使う画面": "SCR-3",
   "理由": "シグネチャー「色付きの深さの線」と状態を定める（principles#gestalt）",
   "由来": "UI-15, UI-17, SCR-3"
  }
 },
 "UI-29": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-29",
   "規則": "投票を押したら、アイコンを duration-bounce と ease-spring で拡大して戻し、色と数を同時に変える",
   "理由": "シグネチャー「弾む投票」で「反応が速い」を示す（principles#motion-purpose フィードバック）",
   "由来": "PSN-1"
  }
 },
 "UI-30": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-30",
   "規則": "新着コメントへ移動したら、その背景を heat-subtle から duration-glow で一度だけ消していく",
   "理由": "移動先を見失わせない（principles#motion-purpose 注意の誘導）",
   "由来": "PSN-1"
  }
 },
 "UI-31": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-31",
   "規則": "画面の遷移は duration-page とし、投稿の作成は下から出て下に戻る",
   "理由": "前進と空間の関係を示す（principles#motion-duration、principles#motion-purpose）",
   "由来": "PSN-1, PSN-2"
  }
 },
 "UI-32": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-32",
   "規則": "開閉とトーストは duration-base で、出現は ease-out、退出は ease-in にする",
   "理由": "principles#motion-duration",
   "由来": "PSN-1"
  }
 },
 "UI-49": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-49",
   "規則": "要約、タイトルの案、AI コメントは、届いたときに動きを付けずに出す",
   "理由": "動きは投票、新着、開閉、遷移に限る（UI-7、principles#motion-purpose）",
   "由来": "PSN-1, FR-S-1, FR-T-1, FR-A-3"
  }
 },
 "UI-33": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-33",
   "規則": "reduced-motion のときは拡大、移動、遷移を止め、色と不透明度の変化だけを残す",
   "理由": "UI-7 を守る（principles#reduced-motion）",
   "由来": "PSN-1"
  }
 },
 "UI-34": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-34",
   "規則": "$contrast の組み合わせをすべて AA で満たし、tokens.py contrast の NG を0件にする",
   "理由": "UI-1 を検査で保証する（principles#contrast）",
   "由来": "PSN-1"
  }
 },
 "UI-35": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-35",
   "規則": "フォーカスは primary の2px の枠で示し、すべての部品で消さない",
   "理由": "principles#keyboard",
   "由来": "PSN-1"
  }
 },
 "UI-36": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-36",
   "規則": "Web フォントは Noto Sans JP の2ウェイトに限り、font-display: swap で本文の表示を待たせない",
   "理由": "書体をそろえつつ「反応が速い」を損なわない",
   "由来": "PSN-1"
  }
 },
 "UI-38": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-38",
   "規則": "メタ情報のコミュニティ名のリンクは24×24 CSS px 以上（WCAG 2.2 2.5.8）とし、UI-5 の例外にする",
   "理由": "投稿カードは全体が詳細へのリンクで44px 以上あり、コミュニティへはサイドバーと詳細のヘッダーからも行ける。メタ行を44px にすると一覧の密度が下がる（PSN-1）",
   "由来": "PSN-1"
  }
 },
 "UI-50": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-50",
   "規則": "確認ダイアログは開いている間フォーカスを閉じ込め、Esc で閉じ、閉じたら元のボタンに戻す",
   "理由": "principles#keyboard",
   "由来": "PSN-2, FR-P-4, FR-K-4"
  }
 },
 "UI-37": {
  "source": "UI_GUIDELINES.md",
  "cells": {
   "ID": "UI-37",
   "規則": "アイコンだけのボタンには aria-label を付け、投票数は「上向き投票、128」のように読み上げる",
   "理由": "見えない利用者にも数と状態を伝える（principles#recognition）",
   "由来": "PSN-1"
  }
 },
 "FLW-1": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "FLW-1",
   "シナリオ": "参加中コミュニティの新着を追って読む",
   "ペルソナ": "PSN-1",
   "開始": "SCR-1",
   "経由する画面": "SCR-1, SCR-3",
   "手数": "2",
   "目標の手数": "2以内",
   "由来": "PSN-1, FR-R-1, FR-R-2, FR-R-6"
  }
 },
 "FLW-2": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "FLW-2",
   "シナリオ": "一覧から投稿に投票する",
   "ペルソナ": "PSN-1",
   "開始": "SCR-1",
   "経由する画面": "SCR-1",
   "手数": "1",
   "目標の手数": "1",
   "由来": "PSN-1, FR-V-1"
  }
 },
 "FLW-3": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "FLW-3",
   "シナリオ": "コメントに返信する",
   "ペルソナ": "PSN-1",
   "開始": "SCR-3",
   "経由する画面": "SCR-3",
   "手数": "3",
   "目標の手数": "3以内",
   "由来": "PSN-1, FR-K-2, FR-K-6"
  }
 },
 "FLW-4": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "FLW-4",
   "シナリオ": "投稿を作成する",
   "ペルソナ": "PSN-2",
   "開始": "SCR-1",
   "経由する画面": "SCR-1, SCR-4, SCR-3",
   "手数": "5",
   "目標の手数": "5以内",
   "由来": "PSN-2, FR-P-1, FR-T-1"
  }
 },
 "FLW-5": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "FLW-5",
   "シナリオ": "コミュニティを探して参加する",
   "ペルソナ": "PSN-1",
   "開始": "SCR-1",
   "経由する画面": "SCR-1, SCR-5",
   "手数": "2",
   "目標の手数": "2以内",
   "由来": "PSN-1, FR-C-3, FR-C-4"
  }
 },
 "FLW-6": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "FLW-6",
   "シナリオ": "コメントで AI に聞く",
   "ペルソナ": "PSN-1",
   "開始": "SCR-3",
   "経由する画面": "SCR-3",
   "手数": "2",
   "目標の手数": "2以内",
   "由来": "FR-A-1, FR-A-3, FR-A-9"
  }
 },
 "FLW-7": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "FLW-7",
   "シナリオ": "コミュニティを作る",
   "ペルソナ": "PSN-2",
   "開始": "SCR-5",
   "経由する画面": "SCR-5, SCR-6, SCR-2",
   "手数": "4",
   "目標の手数": "4以内",
   "由来": "PSN-2, FR-C-1, FR-C-2"
  }
 },
 "FLW-8": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "FLW-8",
   "シナリオ": "自分の投稿かコメントを削除する",
   "ペルソナ": "PSN-2",
   "開始": "SCR-3",
   "経由する画面": "SCR-3",
   "手数": "2",
   "目標の手数": "2以内",
   "由来": "PSN-2, FR-P-4, FR-K-4"
  }
 },
 "SCR-1": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "SCR-1",
   "名前": "ホーム",
   "主タスク（1つ）": "参加中コミュニティの新着から読む投稿を選ぶ",
   "主なペルソナ": "PSN-1",
   "理由": "新着を見逃さない目的に直結する（PSN-1）",
   "由来": "FLW-1, FLW-2"
  }
 },
 "SCR-2": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "SCR-2",
   "名前": "コミュニティ",
   "主タスク（1つ）": "1つのコミュニティの投稿から読む投稿を選ぶ",
   "主なペルソナ": "PSN-1",
   "理由": "関心の範囲を絞って追う入口になる（PSN-1）",
   "由来": "FLW-5"
  }
 },
 "SCR-3": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "SCR-3",
   "名前": "投稿詳細",
   "主タスク（1つ）": "投稿と議論を読む",
   "主なペルソナ": "PSN-1",
   "理由": "深い議論を読み込む目的に直結する（PSN-1）",
   "由来": "FLW-1, FLW-3"
  }
 },
 "SCR-4": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "SCR-4",
   "名前": "投稿の作成",
   "主タスク（1つ）": "投稿を作って送る",
   "主なペルソナ": "PSN-2",
   "理由": "話題を立てる目的に直結する（PSN-2）",
   "由来": "FLW-4"
  }
 },
 "SCR-5": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "SCR-5",
   "名前": "コミュニティを探す",
   "主タスク（1つ）": "参加するコミュニティを選ぶ",
   "主なペルソナ": "PSN-1",
   "理由": "「参加中」の新着を追う前提を作る（PSN-1）",
   "由来": "FLW-5, FLW-7"
  }
 },
 "SCR-6": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "SCR-6",
   "名前": "コミュニティの作成",
   "主タスク（1つ）": "コミュニティを作って送る",
   "主なペルソナ": "PSN-2",
   "理由": "話題の場を自分で用意できる（PSN-2）",
   "由来": "FLW-7, FR-C-1"
  }
 },
 "UI-10": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-10",
   "規則": "モバイル幅では下部タブ（ホーム、探す、投稿）を常に表示する",
   "理由": "PSN-1 はスマホで使うことが半分あり、下部が届きやすい（principles#thumb-zone、principles#jakob）",
   "由来": "PSN-1"
  }
 },
 "UI-11": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-11",
   "規則": "デスクトップ幅では左サイドバーに主な移動先と参加中コミュニティを未読数付きで置く",
   "理由": "PC で使う PSN-1 が新着のある場所を一目で選べる（principles#recognition）",
   "由来": "PSN-1"
  }
 },
 "UI-12": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-12",
   "規則": "「投稿」はモバイル幅で下部タブ、デスクトップ幅でヘッダー右に置き、全画面から1操作で開く",
   "理由": "PSN-2 の含意「投稿の作成は全画面から1操作」",
   "由来": "PSN-2"
  }
 },
 "UI-13": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-13",
   "規則": "投票は一覧と詳細で同じ部品、同じ位置（操作行の先頭）に置く",
   "理由": "位置を覚えずに1タップで投票できる（principles#jakob、PSN-1）",
   "由来": "PSN-1, UI-5"
  }
 },
 "UI-14": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-14",
   "規則": "未読の投稿は一覧で印と「新着」を付け、詳細を開いた時点で既読にする",
   "理由": "PSN-1 の不満「既読と未読の区別がつかない」（UI-4）",
   "由来": "PSN-1, UI-4"
  }
 },
 "UI-15": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-15",
   "規則": "前回の閲覧以降のコメントに「新着」を付け、一覧には「新着コメント N件」を出す",
   "理由": "議論の続きだけを追えるようにする（PSN-1、principles#progressive-disclosure）",
   "由来": "PSN-1, UI-4"
  }
 },
 "UI-16": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-16",
   "規則": "一覧から詳細へ行って戻ったとき、一覧のスクロール位置を保つ",
   "理由": "新着を順に読む流れを切らない（FLW-1）",
   "由来": "PSN-1, FLW-1"
  }
 },
 "UI-17": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-17",
   "規則": "投稿へのコメントの入力は、モバイル幅で画面下部に固定する。コメントへの返信は、そのコメントの直下に入力欄を開く",
   "理由": "短いコメントを気軽に送れる（principles#thumb-zone、印象「気軽」）。どのコメントへの返信かを位置で示す（principles#gestalt。2026-11-27 変更：返信も下部の入力欄で、返信先を入力欄の上に示す、から）",
   "由来": "PSN-1, FLW-3"
  }
 },
 "UI-18": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-18",
   "規則": "投票、参加、送信は結果を待たずに表示を変え、失敗したら戻してトーストで知らせる",
   "理由": "印象「反応が速い」と UI-6 を守る（principles#feedback）",
   "由来": "PSN-1, UI-6"
  }
 },
 "UI-19": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-19",
   "規則": "入力を伴う送信が失敗したときは、入力を保ったまま再試行を示す",
   "理由": "書いた文を失わせない（principles#error-prevention）",
   "由来": "PSN-1, PSN-2"
  }
 },
 "UI-20": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-20",
   "規則": "投稿の作成を閉じても下書きを保ち、次に開いたときに復元する。確認のダイアログは出さない",
   "理由": "確認より取り消しを優先する（principles#error-prevention）",
   "由来": "PSN-2"
  }
 },
 "UI-21": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-21",
   "規則": "ログインは範囲外とし、すべての画面はログイン済みとして設計する",
   "理由": "認証は Cloudflare Access が画面の前で行う（NFR-3）",
   "由来": "NFR-3"
  }
 },
 "UI-45": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-45",
   "規則": "自分の投稿とコメントの削除だけは、取り消せないため確認を1回出す",
   "理由": "UI-20 の例外。取り消しのない操作だけ確認する（principles#error-prevention）",
   "由来": "PSN-2, FR-P-4, FR-K-4"
  }
 },
 "UI-46": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-46",
   "規則": "参加中を押すと退会し、確認は出さない。失敗したら戻してトーストで知らせる",
   "理由": "参加し直せば戻せるため確認を出さない（principles#error-prevention、UI-18）",
   "由来": "PSN-1, FR-C-5"
  }
 },
 "UI-47": {
  "source": "UX_STRUCTURE.md",
  "cells": {
   "ID": "UI-47",
   "規則": "文字数の上限がある入力欄は、入力中に字数と上限を示し、超えたら送信できなくする",
   "理由": "送った後に拒否されないようにする（principles#error-prevention）",
   "由来": "NFR-14"
  }
 },
 "SCR-1/header": {
  "source": "SCR-1.md",
  "cells": {
   "data-ui": "SCR-1/header",
   "名前": "ヘッダー",
   "優先度": "P1",
   "内容": "サービス名、デスクトップ幅では「投稿」",
   "部品": "CMP-7, CMP-1",
   "規則": "UI-12",
   "理由": "投稿を全画面から1操作で開く（PSN-2）"
  }
 },
 "SCR-1/sidebar": {
  "source": "SCR-1.md",
  "cells": {
   "data-ui": "SCR-1/sidebar",
   "名前": "サイドバー",
   "優先度": "P1",
   "内容": "ホーム、探す、参加中コミュニティと未読数（デスクトップ幅のみ）",
   "部品": "CMP-9",
   "規則": "UI-11",
   "理由": "新着のある場所を一目で選ぶ（PSN-1）"
  }
 },
 "SCR-1/sort": {
  "source": "SCR-1.md",
  "cells": {
   "data-ui": "SCR-1/sort",
   "名前": "並びの切り替え",
   "優先度": "P2",
   "内容": "新着順（既定）、人気順",
   "部品": "CMP-6",
   "規則": "―",
   "理由": "既定で新着を追う目的に合わせる（PSN-1）"
  }
 },
 "SCR-1/feed": {
  "source": "SCR-1.md",
  "cells": {
   "data-ui": "SCR-1/feed",
   "名前": "投稿の一覧",
   "優先度": "P1",
   "内容": "投稿カード：投票、コミュニティ名、経過時間、タイトル、本文の冒頭2行、コメント数、新着コメント数、未読の印、未判定の印",
   "部品": "CMP-3, CMP-2, CMP-4, CMP-11, CMP-12, CMP-16",
   "規則": "UI-4, UI-13, UI-14, UI-15, UI-16",
   "理由": "読む投稿を選ぶ主タスクの中心（PSN-1、principles#scan-pattern）"
  }
 },
 "SCR-1/tabbar": {
  "source": "SCR-1.md",
  "cells": {
   "data-ui": "SCR-1/tabbar",
   "名前": "下部タブ",
   "優先度": "P1",
   "内容": "ホーム、探す、投稿（モバイル幅のみ）",
   "部品": "CMP-8",
   "規則": "UI-10, UI-12",
   "理由": "片手で届く位置（principles#thumb-zone）"
  }
 },
 "SCR-1/toast": {
  "source": "SCR-1.md",
  "cells": {
   "data-ui": "SCR-1/toast",
   "名前": "トースト",
   "優先度": "P2",
   "内容": "投票の失敗などの一時的な通知",
   "部品": "CMP-10",
   "規則": "UI-18",
   "理由": "失敗を知らせ、表示を戻した理由を示す（principles#feedback）"
  }
 },
 "SCR-2/header": {
  "source": "SCR-2.md",
  "cells": {
   "data-ui": "SCR-2/header",
   "名前": "ヘッダー",
   "優先度": "P1",
   "内容": "戻る、コミュニティ名、デスクトップ幅では「投稿」",
   "部品": "CMP-7, CMP-1",
   "規則": "UI-12",
   "理由": "場所と戻り方を示す（principles#jakob）"
  }
 },
 "SCR-2/about": {
  "source": "SCR-2.md",
  "cells": {
   "data-ui": "SCR-2/about",
   "名前": "コミュニティの概要",
   "優先度": "P1",
   "内容": "名前、説明1行、参加者数、「参加」または「参加中」",
   "部品": "CMP-5",
   "規則": "UI-18",
   "理由": "参加の判断に要る情報だけを先に示す（principles#progressive-disclosure）"
  }
 },
 "SCR-2/sort": {
  "source": "SCR-2.md",
  "cells": {
   "data-ui": "SCR-2/sort",
   "名前": "並びの切り替え",
   "優先度": "P2",
   "内容": "新着順（既定）、人気順",
   "部品": "CMP-6",
   "規則": "―",
   "理由": "SCR-1 と同じ操作にする（principles#jakob）"
  }
 },
 "SCR-2/feed": {
  "source": "SCR-2.md",
  "cells": {
   "data-ui": "SCR-2/feed",
   "名前": "投稿の一覧",
   "優先度": "P1",
   "内容": "SCR-1/feed と同じ投稿カード（コミュニティ名は出さない）",
   "部品": "CMP-3, CMP-2, CMP-4, CMP-11, CMP-12, CMP-16",
   "規則": "UI-13, UI-14, UI-15, UI-16",
   "理由": "一覧の読み方を画面間でそろえる（PSN-1）"
  }
 },
 "SCR-2/sidebar": {
  "source": "SCR-2.md",
  "cells": {
   "data-ui": "SCR-2/sidebar",
   "名前": "サイドバー",
   "優先度": "P1",
   "内容": "SCR-1/sidebar と同じ（デスクトップ幅のみ）",
   "部品": "CMP-9",
   "規則": "UI-11",
   "理由": "画面をまたいで同じ移動先を示す"
  }
 },
 "SCR-2/tabbar": {
  "source": "SCR-2.md",
  "cells": {
   "data-ui": "SCR-2/tabbar",
   "名前": "下部タブ",
   "優先度": "P1",
   "内容": "SCR-1/tabbar と同じ（モバイル幅のみ）",
   "部品": "CMP-8",
   "規則": "UI-10",
   "理由": "principles#thumb-zone"
  }
 },
 "SCR-2/toast": {
  "source": "SCR-2.md",
  "cells": {
   "data-ui": "SCR-2/toast",
   "名前": "トースト",
   "優先度": "P2",
   "内容": "参加の失敗などの通知",
   "部品": "CMP-10",
   "規則": "UI-18",
   "理由": "principles#feedback"
  }
 },
 "SCR-3/header": {
  "source": "SCR-3.md",
  "cells": {
   "data-ui": "SCR-3/header",
   "名前": "ヘッダー",
   "優先度": "P1",
   "内容": "戻る、コミュニティ名",
   "部品": "CMP-7",
   "規則": "―",
   "理由": "場所と戻り方を示す（principles#jakob）"
  }
 },
 "SCR-3/post": {
  "source": "SCR-3.md",
  "cells": {
   "data-ui": "SCR-3/post",
   "名前": "投稿",
   "優先度": "P1",
   "内容": "コミュニティ名、作成者、経過時間、タイトル、本文、投票、コメント数、未判定の印、自分の投稿なら「削除」",
   "部品": "CMP-2, CMP-12, CMP-11, CMP-16, CMP-1, CMP-17",
   "規則": "UI-2, UI-3, UI-13, UI-44, UI-45",
   "理由": "議論の起点を読み込む（PSN-1）"
  }
 },
 "SCR-3/summary": {
  "source": "SCR-3.md",
  "cells": {
   "data-ui": "SCR-3/summary",
   "名前": "AI の要約",
   "優先度": "P1",
   "内容": "「AI」の文言と印、「AI の要約」、要約の文。届くまで仮表示",
   "部品": "CMP-15, CMP-12",
   "規則": "UI-39, UI-40, UI-41, UI-42, UI-49",
   "理由": "長い議論を読む前の手がかり（PSN-1、principles#progressive-disclosure）"
  }
 },
 "SCR-3/new-jump": {
  "source": "SCR-3.md",
  "cells": {
   "data-ui": "SCR-3/new-jump",
   "名前": "次の新着へ",
   "優先度": "P1",
   "内容": "新着コメント数と「次の新着へ」",
   "部品": "CMP-4, CMP-1",
   "規則": "UI-15",
   "理由": "議論の続きだけを追う（PSN-1）"
  }
 },
 "SCR-3/comments": {
  "source": "SCR-3.md",
  "cells": {
   "data-ui": "SCR-3/comments",
   "名前": "コメントのツリー",
   "優先度": "P1",
   "内容": "コメント：作成者、経過時間、本文、投票、「返信」、自分のコメントなら「削除」、新着の印、未判定の印、深さの線。削除済みで返信のあるコメントは本文を伏せる。AI コメントは「AI」の印とモデル名。5段より深い返信は「続きの返信 N件」に畳む",
   "部品": "CMP-14, CMP-2, CMP-4, CMP-15, CMP-16, CMP-1, CMP-17, CMP-11, CMP-12",
   "規則": "UI-2, UI-3, UI-4, UI-15, UI-39, UI-44",
   "理由": "長い議論の関係を追う（PSN-1、principles#gestalt、principles#progressive-disclosure）"
  }
 },
 "SCR-3/composer": {
  "source": "SCR-3.md",
  "cells": {
   "data-ui": "SCR-3/composer",
   "名前": "コメント入力",
   "優先度": "P1",
   "内容": "投稿へのコメントの入力欄、文字数（上限2,000字）、「送信」。拒否の理由（CMP-11）。モバイル幅は下部固定、デスクトップ幅は投稿の直下",
   "部品": "CMP-13, CMP-1, CMP-11",
   "規則": "UI-17, UI-19, UI-43, UI-47",
   "理由": "短いコメントを気軽に送る（PSN-1、principles#thumb-zone）"
  }
 },
 "SCR-3/reply": {
  "source": "SCR-3.md",
  "cells": {
   "data-ui": "SCR-3/reply",
   "名前": "返信の入力",
   "優先度": "P1",
   "内容": "「返信」を押したコメントの直下に開く。入力欄、文字数、「やめる」「送信」。送信の失敗と拒否の理由",
   "部品": "CMP-13, CMP-1, CMP-11",
   "規則": "UI-17, UI-19, UI-43, UI-47",
   "理由": "どのコメントへの返信かを位置で示す（principles#gestalt）"
  }
 },
 "SCR-3/toast": {
  "source": "SCR-3.md",
  "cells": {
   "data-ui": "SCR-3/toast",
   "名前": "トースト",
   "優先度": "P2",
   "内容": "投票の失敗などの通知",
   "部品": "CMP-10",
   "規則": "UI-18",
   "理由": "principles#feedback"
  }
 },
 "SCR-4/header": {
  "source": "SCR-4.md",
  "cells": {
   "data-ui": "SCR-4/header",
   "名前": "ヘッダー",
   "優先度": "P1",
   "内容": "「閉じる」、見出し、「投稿する」",
   "部品": "CMP-7, CMP-1",
   "規則": "UI-20",
   "理由": "閉じても失わないので確認を出さない（principles#error-prevention）"
  }
 },
 "SCR-4/community": {
  "source": "SCR-4.md",
  "cells": {
   "data-ui": "SCR-4/community",
   "名前": "コミュニティの選択",
   "優先度": "P1",
   "内容": "すべてのコミュニティから選ぶ。参加中を先頭に、続きは下へ読み込む（FR-P-2）",
   "部品": "CMP-13, CMP-11, CMP-12",
   "規則": "―",
   "理由": "選択式で入力の誤りを防ぐ（principles#error-prevention）"
  }
 },
 "SCR-4/title": {
  "source": "SCR-4.md",
  "cells": {
   "data-ui": "SCR-4/title",
   "名前": "タイトル",
   "優先度": "P1",
   "内容": "入力欄、文字数（上限300字）",
   "部品": "CMP-13",
   "規則": "―",
   "理由": "話題を一目で伝える要素（PSN-2）"
  }
 },
 "SCR-4/title-suggest": {
  "source": "SCR-4.md",
  "cells": {
   "data-ui": "SCR-4/title-suggest",
   "名前": "タイトルの提案",
   "優先度": "P2",
   "内容": "「AI で提案」、案（「AI」の文言と印）。案は1件（API は1件を返す。2026-11-27）。画面独自の押せる行で、折り返して全文を示し、押すとタイトルに入る",
   "部品": "CMP-1, CMP-15",
   "規則": "UI-39, UI-42, UI-49",
   "理由": "入力を妨げない補助にする（PSN-2、principles#hick）"
  }
 },
 "SCR-4/body": {
  "source": "SCR-4.md",
  "cells": {
   "data-ui": "SCR-4/body",
   "名前": "本文",
   "優先度": "P2",
   "内容": "入力欄（任意）、文字数（上限5,000字）",
   "部品": "CMP-13",
   "規則": "UI-2, UI-47",
   "理由": "本文は任意なので強さを下げる（principles#hierarchy）"
  }
 },
 "SCR-4/draft": {
  "source": "SCR-4.md",
  "cells": {
   "data-ui": "SCR-4/draft",
   "名前": "下書きの表示",
   "優先度": "P2",
   "内容": "「下書きを復元しました」と「破棄」",
   "部品": "CMP-1",
   "規則": "UI-20",
   "理由": "復元を知らせ、不要なら取り消せる（principles#feedback）"
  }
 },
 "SCR-5/header": {
  "source": "SCR-5.md",
  "cells": {
   "data-ui": "SCR-5/header",
   "名前": "ヘッダー",
   "優先度": "P1",
   "内容": "見出し、デスクトップ幅では「投稿」",
   "部品": "CMP-7, CMP-1",
   "規則": "UI-12",
   "理由": "PSN-2"
  }
 },
 "SCR-5/create": {
  "source": "SCR-5.md",
  "cells": {
   "data-ui": "SCR-5/create",
   "名前": "作成の入口",
   "優先度": "P2",
   "内容": "「コミュニティを作る」",
   "部品": "CMP-1",
   "規則": "―",
   "理由": "探して見つからないときに作れる（PSN-2、principles#hick）"
  }
 },
 "SCR-5/list": {
  "source": "SCR-5.md",
  "cells": {
   "data-ui": "SCR-5/list",
   "名前": "コミュニティの一覧",
   "優先度": "P1",
   "内容": "名前、説明1行、参加者数、今日の投稿数、「参加」または「参加中」。参加者の多い順",
   "部品": "CMP-5, CMP-11, CMP-12",
   "規則": "UI-18",
   "理由": "賑わいを数で示し、その場で参加できる（印象「賑わい」、principles#recognition）"
  }
 },
 "SCR-5/sidebar": {
  "source": "SCR-5.md",
  "cells": {
   "data-ui": "SCR-5/sidebar",
   "名前": "サイドバー",
   "優先度": "P1",
   "内容": "SCR-1/sidebar と同じ（デスクトップ幅のみ）",
   "部品": "CMP-9",
   "規則": "UI-11",
   "理由": "画面をまたいで同じ移動先を示す"
  }
 },
 "SCR-5/tabbar": {
  "source": "SCR-5.md",
  "cells": {
   "data-ui": "SCR-5/tabbar",
   "名前": "下部タブ",
   "優先度": "P1",
   "内容": "SCR-1/tabbar と同じ（モバイル幅のみ）",
   "部品": "CMP-8",
   "規則": "UI-10",
   "理由": "principles#thumb-zone"
  }
 },
 "SCR-5/toast": {
  "source": "SCR-5.md",
  "cells": {
   "data-ui": "SCR-5/toast",
   "名前": "トースト",
   "優先度": "P2",
   "内容": "参加の失敗の通知",
   "部品": "CMP-10",
   "規則": "UI-18",
   "理由": "principles#feedback"
  }
 },
 "SCR-6/header": {
  "source": "SCR-6.md",
  "cells": {
   "data-ui": "SCR-6/header",
   "名前": "ヘッダー",
   "優先度": "P1",
   "内容": "「閉じる」、見出し、「作成する」",
   "部品": "CMP-7, CMP-1",
   "規則": "―",
   "理由": "投稿の作成（SCR-4）と同じ形にする（principles#jakob）"
  }
 },
 "SCR-6/name": {
  "source": "SCR-6.md",
  "cells": {
   "data-ui": "SCR-6/name",
   "名前": "名前",
   "優先度": "P1",
   "内容": "入力欄、文字数（上限30字）",
   "部品": "CMP-13",
   "規則": "UI-47",
   "理由": "コミュニティを見分ける要素（PSN-2）"
  }
 },
 "SCR-6/description": {
  "source": "SCR-6.md",
  "cells": {
   "data-ui": "SCR-6/description",
   "名前": "説明",
   "優先度": "P2",
   "内容": "入力欄（任意）、文字数（上限200字）",
   "部品": "CMP-13",
   "規則": "UI-47",
   "理由": "任意なので強さを下げる（principles#hierarchy）"
  }
 },
 "CMP-1/label": {
  "source": "CMP-1.md",
  "cells": {
   "部位": "label",
   "data-ui": "CMP-1/label",
   "内容": "ボタンの文字。アイコンを伴うときは文字の左に横並びにする（ヘッダーの「投稿」）",
   "必須": "○"
  }
 },
 "CMP-10/message": {
  "source": "CMP-10.md",
  "cells": {
   "部位": "message",
   "data-ui": "CMP-10/message",
   "内容": "通知の文",
   "必須": "○"
  }
 },
 "CMP-11/message": {
  "source": "CMP-11.md",
  "cells": {
   "部位": "message",
   "data-ui": "CMP-11/message",
   "内容": "説明の文",
   "必須": "○"
  }
 },
 "CMP-11/action": {
  "source": "CMP-11.md",
  "cells": {
   "部位": "action",
   "data-ui": "CMP-11/action",
   "内容": "次の操作（CMP-1）",
   "必須": "―"
  }
 },
 "CMP-13/label": {
  "source": "CMP-13.md",
  "cells": {
   "部位": "label",
   "data-ui": "CMP-13/label",
   "内容": "ラベル（見えるか、見えない文字）",
   "必須": "○"
  }
 },
 "CMP-13/control": {
  "source": "CMP-13.md",
  "cells": {
   "部位": "control",
   "data-ui": "CMP-13/control",
   "内容": "入力欄",
   "必須": "○"
  }
 },
 "CMP-13/counter": {
  "source": "CMP-13.md",
  "cells": {
   "部位": "counter",
   "data-ui": "CMP-13/counter",
   "内容": "文字数",
   "必須": "―"
  }
 },
 "CMP-13/message": {
  "source": "CMP-13.md",
  "cells": {
   "部位": "message",
   "data-ui": "CMP-13/message",
   "内容": "エラーの直し方",
   "必須": "―"
  }
 },
 "CMP-14/rail": {
  "source": "CMP-14.md",
  "cells": {
   "部位": "rail",
   "data-ui": "CMP-14/rail",
   "内容": "深さの線",
   "必須": "○"
  }
 },
 "CMP-14/meta": {
  "source": "CMP-14.md",
  "cells": {
   "部位": "meta",
   "data-ui": "CMP-14/meta",
   "内容": "新着の印、作成者か AI の印（CMP-15）、経過時間、判定待ちの印（CMP-16）",
   "必須": "○"
  }
 },
 "CMP-14/body": {
  "source": "CMP-14.md",
  "cells": {
   "部位": "body",
   "data-ui": "CMP-14/body",
   "内容": "本文",
   "必須": "○"
  }
 },
 "CMP-14/actions": {
  "source": "CMP-14.md",
  "cells": {
   "部位": "actions",
   "data-ui": "CMP-14/actions",
   "内容": "投票（CMP-2 の sm）、「返信」、自分のコメントなら「削除」",
   "必須": "○"
  }
 },
 "CMP-14/ai-pending": {
  "source": "CMP-14.md",
  "cells": {
   "部位": "ai-pending",
   "data-ui": "CMP-14/ai-pending",
   "内容": "AI の返信を作成中か、届いていないことの案内（CMP-15 と文）",
   "必須": "―"
  }
 },
 "CMP-15/label": {
  "source": "CMP-15.md",
  "cells": {
   "部位": "label",
   "data-ui": "CMP-15/label",
   "差し込み口": "―",
   "内容": "「AI」",
   "必須": "○"
  }
 },
 "CMP-15/model": {
  "source": "CMP-15.md",
  "cells": {
   "部位": "model",
   "data-ui": "CMP-15/model",
   "差し込み口": "―",
   "内容": "モデル名",
   "必須": "―"
  }
 },
 "CMP-16/label": {
  "source": "CMP-16.md",
  "cells": {
   "部位": "label",
   "data-ui": "CMP-16/label",
   "差し込み口": "―",
   "内容": "「判定待ち」",
   "必須": "○"
  }
 },
 "CMP-17/message": {
  "source": "CMP-17.md",
  "cells": {
   "部位": "message",
   "data-ui": "CMP-17/message",
   "差し込み口": "―",
   "内容": "確認の文",
   "必須": "○"
  }
 },
 "CMP-17/confirm": {
  "source": "CMP-17.md",
  "cells": {
   "部位": "confirm",
   "data-ui": "CMP-17/confirm",
   "差し込み口": "―",
   "内容": "実行のボタン（CMP-1 の danger）",
   "必須": "○"
  }
 },
 "CMP-17/cancel": {
  "source": "CMP-17.md",
  "cells": {
   "部位": "cancel",
   "data-ui": "CMP-17/cancel",
   "差し込み口": "―",
   "内容": "やめるボタン（CMP-1 の secondary）",
   "必須": "○"
  }
 },
 "CMP-2/up": {
  "source": "CMP-2.md",
  "cells": {
   "部位": "up",
   "data-ui": "CMP-2/up",
   "内容": "上向きの矢印のボタン",
   "必須": "○"
  }
 },
 "CMP-2/count": {
  "source": "CMP-2.md",
  "cells": {
   "部位": "count",
   "data-ui": "CMP-2/count",
   "内容": "合計の数",
   "必須": "○"
  }
 },
 "CMP-2/down": {
  "source": "CMP-2.md",
  "cells": {
   "部位": "down",
   "data-ui": "CMP-2/down",
   "内容": "下向きの矢印のボタン",
   "必須": "○"
  }
 },
 "CMP-3/meta": {
  "source": "CMP-3.md",
  "cells": {
   "部位": "meta",
   "data-ui": "CMP-3/meta",
   "内容": "新着の印、コミュニティ名、経過時間",
   "必須": "○"
  }
 },
 "CMP-3/title": {
  "source": "CMP-3.md",
  "cells": {
   "部位": "title",
   "data-ui": "CMP-3/title",
   "内容": "タイトル（詳細へのリンク）",
   "必須": "○"
  }
 },
 "CMP-3/excerpt": {
  "source": "CMP-3.md",
  "cells": {
   "部位": "excerpt",
   "data-ui": "CMP-3/excerpt",
   "内容": "本文の冒頭2行",
   "必須": "―"
  }
 },
 "CMP-3/actions": {
  "source": "CMP-3.md",
  "cells": {
   "部位": "actions",
   "data-ui": "CMP-3/actions",
   "内容": "投票（CMP-2）、コメント数、新着コメント数",
   "必須": "○"
  }
 },
 "CMP-4/label": {
  "source": "CMP-4.md",
  "cells": {
   "部位": "label",
   "data-ui": "CMP-4/label",
   "内容": "「新着」または「新着コメント N件」",
   "必須": "○"
  }
 },
 "CMP-5/label": {
  "source": "CMP-5.md",
  "cells": {
   "部位": "label",
   "data-ui": "CMP-5/label",
   "内容": "「参加」または「参加中」",
   "必須": "○"
  }
 },
 "CMP-6/option": {
  "source": "CMP-6.md",
  "cells": {
   "部位": "option",
   "data-ui": "CMP-6/option",
   "内容": "「新着順」「人気順」",
   "必須": "○"
  }
 },
 "CMP-7/leading": {
  "source": "CMP-7.md",
  "cells": {
   "部位": "leading",
   "data-ui": "CMP-7/leading",
   "内容": "戻る、閉じる、またはサービス名",
   "必須": "○"
  }
 },
 "CMP-7/title": {
  "source": "CMP-7.md",
  "cells": {
   "部位": "title",
   "data-ui": "CMP-7/title",
   "内容": "画面の見出し",
   "必須": "○"
  }
 },
 "CMP-7/action": {
  "source": "CMP-7.md",
  "cells": {
   "部位": "action",
   "data-ui": "CMP-7/action",
   "内容": "右端の操作（投稿、投稿する）",
   "必須": "―"
  }
 },
 "CMP-8/item": {
  "source": "CMP-8.md",
  "cells": {
   "部位": "item",
   "data-ui": "CMP-8/item",
   "内容": "アイコンとラベル（ホーム、探す、投稿）",
   "必須": "○"
  }
 },
 "CMP-9/nav": {
  "source": "CMP-9.md",
  "cells": {
   "部位": "nav",
   "data-ui": "CMP-9/nav",
   "内容": "ホーム、探す",
   "必須": "○"
  }
 },
 "CMP-9/communities": {
  "source": "CMP-9.md",
  "cells": {
   "部位": "communities",
   "data-ui": "CMP-9/communities",
   "内容": "参加中コミュニティと未読数",
   "必須": "○"
  }
 }
};
