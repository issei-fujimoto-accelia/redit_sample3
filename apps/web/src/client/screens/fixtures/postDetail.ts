// 投稿の詳細の固定データ（モックの screens/SCR-3.html と同じ内容）
import type { CommentNode, PostDetail } from "../../lib/commentTree";

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
const COOKING = { id: "seed-cooking", name: "自炊のコツ" };

let seq = 0;
type Seed = { id?: string; author?: string; min: number; body: string | null; score: number; myVote?: 1 | -1 | 0; isNew?: boolean; own?: boolean; pending?: boolean; ai?: string; deleted?: boolean };
const cm = (s: Seed, replies: CommentNode[] = []): CommentNode => ({
  id: s.id ?? `fc-${++seq}`,
  parentId: null,
  depth: 1,
  body: s.deleted ? null : s.body,
  deleted: Boolean(s.deleted),
  author: s.deleted || s.ai ? null : { name: s.author ?? "", isMe: Boolean(s.own) },
  isAi: Boolean(s.ai),
  aiModel: s.ai ?? null,
  score: s.score,
  myVote: s.myVote ?? 0,
  moderation: s.pending ? "pending" : "passed",
  isNew: Boolean(s.isNew),
  createdAt: ago(s.min),
  replies,
});

/** 親子の parentId と depth を付け直す */
const link = (tree: CommentNode[], parentId: string | null = null, depth = 1): CommentNode[] =>
  tree.map((c) => ({ ...c, parentId, depth, replies: link(c.replies, c.id, depth + 1) }));

export const fixturePost = (opts: { own?: boolean; pending?: boolean; long?: boolean } = {}): PostDetail => ({
  id: "fixture-post",
  community: COOKING,
  title: opts.long ? "一人暮らし10年目、作り置きと冷凍のルールを全部書き出してみたら思ったより長くなったので共有します" : "作り置きは何日まで大丈夫？",
  body: opts.long
    ? "まず前提として、冷蔵の作り置きは3日で食べ切る、と決めています。4日目以降に残ったものは、火を通し直してから冷凍に回します。\n\n汁気の多いおかずは傷みやすいので、最初から小分けにして冷凍します。和え物は当日と翌日だけ。揚げ物は冷凍して、食べるときにトースターで温め直すと食感が戻ります。\n\nご飯は炊きたてを一膳ずつラップで包み、粗熱が取れたらすぐ冷凍。肉は買ってきた日に下味をつけて冷凍すると、平日の調理が10分で終わります。\n\nこのルールにしてから、捨てる食材がほとんどなくなりました。皆さんのルールもぜひ教えてください。"
    : "日曜にまとめて作っていますが、木曜あたりになると食べてよいのか心配になります。\n\n冷蔵で何日、冷凍なら何日、と決めている人がいたら、目安と理由を教えてください。おかずの種類によって分けているかどうかも知りたいです。",
  author: { name: "yuki", isMe: Boolean(opts.own) },
  score: opts.long ? 12000 : 128,
  myVote: opts.long ? 0 : 1,
  commentCount: opts.long ? 3456 : 42,
  unread: false,
  newCommentCount: 5,
  moderation: opts.pending ? "pending" : "passed",
  createdAt: ago(180),
});

/** default など：新着5件、最大深さ5（さらに2件を畳む）、AI コメント1件 */
export const fullComments = (): CommentNode[] => {
  seq = 0;
  return link([
    cm({ author: "mikan", min: 120, body: "冷蔵は3日まで、と決めています。4日目に残っていたら火を通して冷凍に回します。", score: 34 }, [
      cm({ id: "fc-taro", author: "taro", min: 60, body: "同じく3日派です。汁気の多いものは最初から冷凍しています。", score: 12, myVote: 1 }, [
        cm({ author: "hana", min: 20, body: "汁物を冷凍するときは、平たく伸ばすと解凍が早いですよ。", score: 5, isNew: true }),
      ]),
    ]),
    cm({ author: "ken", min: 60, body: "保存容器を煮沸してから使うだけで、だいぶ持ちが変わりました。", score: 21 }, [
      cm({ author: "sora", min: 45, body: "煮沸は面倒なので、アルコールスプレーで済ませています。", score: 3, isNew: true }, [
        cm({ author: "ken", min: 30, body: "それでも十分だと思います。", score: 2, isNew: true }, [
          cm({ author: "sora", min: 15, body: "ありがとうございます、続けてみます。", score: 1, isNew: true }, [
            cm({ author: "yuki", min: 5, body: "参考になります！", score: 1, isNew: true }, [
              cm({ author: "ken", min: 4, body: "またコツがあれば教えてください。", score: 0 }, [cm({ author: "yuki", min: 3, body: "はい！", score: 0 })]),
            ]),
          ]),
        ]),
      ]),
    ]),
    cm({ author: "mio", min: 180, body: "和え物は当日と翌日だけにしています。@ai 和え物は何日もちますか？", score: 8 }, [
      cm({ ai: "llama-3.1-8b-instruct-fp8-fast", min: 1, body: "一般的には冷蔵で1〜2日が目安とされています。水分が出やすいので、食べる直前に和えると風味も保てます。", score: 2 }),
    ]),
  ]);
};

/** moderation-pending、own、delete-confirm、deleted-comment：自分のコメント（判定待ち）か、返信のある削除済み */
export const ownComments = (variant: "own" | "deleted"): CommentNode[] => {
  seq = 100;
  return link([
    cm({ author: "mikan", min: 120, body: "冷蔵は3日まで、と決めています。4日目に残っていたら火を通して冷凍に回します。", score: 34 }, [
      variant === "own"
        ? cm({ id: "fc-own", author: "あなた", min: 1, body: "ラベルに日付を書いて、古いものから使っています。", score: 1, own: true, pending: true })
        : cm({ min: 90, body: null, score: 0, deleted: true }, [cm({ author: "hana", min: 20, body: "汁物を冷凍するときは、平たく伸ばすと解凍が早いですよ。", score: 5 })]),
    ]),
    cm({ author: "mio", min: 180, body: "和え物は当日と翌日だけにしています。", score: 8 }),
  ]);
};

/** no-new：新着なし */
export const noNewComments = (): CommentNode[] => {
  seq = 200;
  return link([
    cm({ author: "mikan", min: 120, body: "冷蔵は3日まで、と決めています。4日目に残っていたら火を通して冷凍に回します。", score: 34 }, [
      cm({ author: "taro", min: 60, body: "同じく3日派です。汁気の多いものは最初から冷凍しています。", score: 12, myVote: 1 }),
    ]),
    cm({ author: "mio", min: 180, body: "和え物は当日と翌日だけにしています。", score: 8 }),
  ]);
};

/** long：深さ5で、さらに4件を畳む。畳んだ中の4件も新着（新着は合わせて5件） */
export const longComments = (): CommentNode[] => {
  seq = 300;
  const deep = (n: number): CommentNode[] => (n === 0 ? [] : [cm({ author: "ken", min: 20 - n, body: "続きの返信です。", score: 0, isNew: true }, deep(n - 1))]);
  return link([
    cm(
      {
        author: "mikan",
        min: 120,
        body: "冷蔵は3日まで、と決めています。4日目に残っていたら火を通して冷凍に回します。冷凍したものは1か月以内に食べ切るようにしていて、容器に日付を書いたマスキングテープを貼っています。冷凍庫の手前に古いものを置くだけで、食べ忘れがかなり減りました。",
        score: 2345,
      },
      [
        cm({ author: "taro", min: 60, body: "日付を書くの、大事ですね。", score: 512 }, [
          cm({ author: "hana", min: 50, body: "テープの色を曜日で変えるとさらに分かりやすいです。", score: 88, isNew: true }, [
            cm({ author: "ken", min: 40, body: "それいいですね。", score: 12 }, [cm({ author: "sora", min: 30, body: "真似します。", score: 3 }, deep(4))]),
          ]),
        ]),
      ],
    ),
  ]);
};

export const FIXTURE_SUMMARY =
  "冷蔵の作り置きは3日までとする人が多く、残ったものは火を通して冷凍に回すという意見がまとまっています。保存容器の消毒や、冷凍時に日付を書く工夫も挙がっています。";

/** ai-requested、ai-late：AI の返信を待っている自分のコメント */
export const aiWaitingComment = (min: number): CommentNode => ({
  ...cm({ id: "fc-ai-wait", author: "あなた", min, body: "@ai 冷凍したご飯は何日もちますか？", score: 0, own: true }),
});
