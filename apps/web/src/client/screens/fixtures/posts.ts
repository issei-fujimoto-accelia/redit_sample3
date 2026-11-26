// 投稿の一覧の固定データ（モックの screens/SCR-1.html と同じ内容）
import type { Post } from "../../lib/postList";

const COMMUNITY = {
  cats: { id: "seed-cats", name: "ねこ部" },
  cooking: { id: "seed-cooking", name: "自炊のコツ" },
  camp: { id: "seed-camp", name: "週末キャンプ" },
} as const;

type Seed = {
  c: keyof typeof COMMUNITY | { id: string; name: string };
  min: number;
  title: string;
  body?: string;
  score: number;
  myVote?: 1 | -1 | 0;
  comments: number;
  newComments?: number;
  unread?: boolean;
  pending?: boolean;
};

let seq = 0;
/** 固定データを作るたびに id を振り直す（同じ状態なら同じ id） */
const fresh = <T>(make: () => T) => () => {
  seq = 0;
  return make();
};
const post = (s: Seed): Post => ({
  id: `fixture-${++seq}`,
  community: typeof s.c === "string" ? COMMUNITY[s.c] : s.c,
  title: s.title,
  body: s.body ?? "",
  author: { name: "fixture", isMe: false },
  score: s.score,
  myVote: s.myVote ?? 0,
  commentCount: s.comments,
  unread: s.unread ?? false,
  newCommentCount: s.newComments ?? 0,
  moderation: s.pending ? "pending" : "passed",
  createdAt: new Date(Date.now() - s.min * 60_000).toISOString(),
});

/** moderation-pending の先頭に足す、判定がまだの投稿 */
export const pendingPost = (): Post =>
  post({ c: "cooking", min: 1, title: "お弁当の作り置き、朝どこまで詰めていますか", score: 1, comments: 0, pending: true });

/** default、vote-failed：10件、うち未読4件 */
export const homePosts = fresh((): Post[] => [
  post({ c: "cooking", min: 3, title: "作り置きは何日まで大丈夫？", body: "日曜にまとめて作っていますが、木曜あたりが心配です。皆さんはどう判断していますか。", score: 128, comments: 42, newComments: 5, unread: true }),
  post({ c: "cats", min: 12, title: "うちの猫が段ボールから出てこない", body: "新しい箱を置いたら丸一日こもっています。皆さんの猫もそうですか？", score: 86, comments: 23, unread: true }),
  post({ c: "camp", min: 40, title: "11月の高原キャンプ、寝袋は何度対応が必要？", body: "最低気温が0度くらいの予報です。手持ちは5度対応しかありません。", score: 54, myVote: 1, comments: 31, newComments: 2, unread: true }),
  post({ c: "cats", min: 60, title: "爪とぎを3種類並べたら、結局ソファ", score: 210, comments: 58, unread: true }),
  post({ c: "cooking", min: 120, title: "鶏むね肉をしっとりさせる一番簡単な方法", body: "塩と砂糖を揉み込んで、沸騰したお湯に入れて火を止めるだけ。", score: 512, comments: 97, newComments: 8 }),
  post({ c: "camp", min: 180, title: "焚き火台の灰、どう片付けていますか", score: 33, comments: 12 }),
  post({ c: "cats", min: 300, title: "保護猫を迎えて1か月。やっと膝に乗ってくれた", body: "最初の2週間はベッドの下から出てきませんでした。", score: 1024, myVote: 1, comments: 140 }),
  post({ c: "cooking", min: 360, title: "味噌汁の具、今日は何にしましたか", score: 45, comments: 66 }),
  post({ c: "camp", min: 480, title: "ソロ用のテーブル、低いのと高いのどっち派？", score: 27, comments: 19 }),
  post({ c: "cooking", min: 600, title: "冷凍ご飯を一番おいしく温める時間", score: 88, myVote: -1, comments: 25 }),
]);

/** caught-up：未読の投稿が0件 */
export const caughtUpPosts = fresh((): Post[] => [
  post({ c: "cooking", min: 120, title: "鶏むね肉をしっとりさせる一番簡単な方法", body: "塩と砂糖を揉み込んで、沸騰したお湯に入れて火を止めるだけ。", score: 512, comments: 97 }),
  post({ c: "camp", min: 180, title: "焚き火台の灰、どう片付けていますか", score: 33, comments: 12 }),
  post({ c: "cats", min: 300, title: "保護猫を迎えて1か月。やっと膝に乗ってくれた", score: 1024, myVote: 1, comments: 140 }),
]);

/** long：タイトルが長い、数が5桁 */
export const longPosts = fresh((): Post[] => [
  post({
    c: "camp",
    min: 300,
    title: "初めてのソロキャンプで持っていってよかったもの、持っていかなくてよかったもの、次は絶対に持っていくものを全部まとめてみたので、これから始める人の参考になればうれしいです",
    body: "寝袋、マット、ランタン、焚き火台、チェア、テーブル、クッカー、ガスバーナー、カトラリー、ウォータージャグ、クーラーボックス、着替え、雨具、救急セット、ヘッドライト、予備電池、ゴミ袋、軍手。",
    score: 12000,
    comments: 3456,
    newComments: 128,
    unread: true,
  }),
  post({ c: { id: "fixture-long", name: "はじめてのプログラミングとちょっとした質問の広場" }, min: 1440, title: "短いタイトル", score: 99000, comments: 11000 }),
]);

/** 人気順の固定データ（FR-H-3：スコアの降順、同点は新しい順） */
export const byTop = (items: Post[]) =>
  [...items].sort((a, b) => b.score - a.score || b.createdAt.localeCompare(a.createdAt));

const CATS = { id: "seed-cats", name: "ねこ部" };

/** SCR-2 の moderation-pending の先頭に足す、判定がまだの投稿 */
export const communityPendingPost = (): Post =>
  post({ c: CATS, min: 1, title: "新しい爪とぎを買ったら箱のほうが人気", score: 1, comments: 0, pending: true });

/** SCR-2 の default など：ねこ部の6件 */
export const communityPosts = fresh((): Post[] => [
  post({ c: CATS, min: 12, title: "うちの猫が段ボールから出てこない", body: "新しい箱を置いたら丸一日こもっています。皆さんの猫もそうですか？", score: 86, comments: 23, newComments: 3, unread: true }),
  post({ c: CATS, min: 60, title: "爪とぎを3種類並べたら、結局ソファ", score: 210, comments: 58, unread: true }),
  post({ c: CATS, min: 300, title: "保護猫を迎えて1か月。やっと膝に乗ってくれた", body: "最初の2週間はベッドの下から出てきませんでした。", score: 1024, myVote: 1, comments: 140 }),
  post({ c: CATS, min: 540, title: "自動給餌器、使っている人いますか", score: 41, comments: 35 }),
  post({ c: CATS, min: 720, title: "寝顔コンテスト（今週）", body: "今週もいちばんゆるい寝顔を募集します。", score: 356, comments: 204 }),
  post({ c: CATS, min: 1440, title: "キャットタワーを窓際に置いたら鳥を見張るように", score: 77, comments: 18 }),
]);
