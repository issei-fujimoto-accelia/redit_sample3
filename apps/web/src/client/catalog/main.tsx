// 部品の見本ページ（W-18）。モックの components.html の各 section と同じ例を、同じ順に並べる
import type { Child } from "hono/jsx";
import { render, useState } from "hono/jsx/dom";
import { AppHeader } from "../components/AppHeader";
import { Button } from "../components/Button";
import { JoinToggle } from "../components/JoinToggle";
import { NewBadge } from "../components/NewBadge";
import { PostCard } from "../components/PostCard";
import { Sidebar } from "../components/Sidebar";
import { type Sort, SortTabs } from "../components/SortTabs";
import { TabBar } from "../components/TabBar";
import { Vote, type VoteValue } from "../components/Vote";
import "../styles/app.css";

const Ex = ({ name, children }: { name: string; children: Child }) => (
  <div class="contents" data-example={name}>
    {children}
  </div>
);

const Section = ({ id, title, children }: { id: string; title: string; children: Child }) => (
  <section id={id} class="space-y-4">
    <h2 class="text-lg font-bold">{title}</h2>
    {children}
  </section>
);

/** 押すと表示が変わる投票（見本ページで動きを確かめる） */
const LiveVote = ({ count, value = "none" as VoteValue, size }: { count: number; value?: VoteValue; size?: "md" | "sm" }) => {
  const [v, setV] = useState<VoteValue>(value);
  const n = count + (v === "up" ? 1 : v === "down" ? -1 : 0) - (value === "up" ? 1 : value === "down" ? -1 : 0);
  return <Vote count={String(n)} value={v} size={size} onVote={(d) => setV(v === d ? "none" : d)} />;
};
const LiveJoin = ({ joined, name }: { joined?: boolean; name: string }) => {
  const [on, setOn] = useState(Boolean(joined));
  return <JoinToggle joined={on} communityName={name} onToggle={() => setOn(!on)} />;
};
const LiveSort = ({ value }: { value?: Sort }) => {
  const [v, setV] = useState<Sort>(value ?? "new");
  return <SortTabs value={v} onChange={setV} />;
};

const SIDEBAR = [
  { name: "ねこ部", unreadCount: 3 },
  { name: "自炊のコツ", unreadCount: 12 },
  { name: "週末キャンプ", unreadCount: 0 },
];

const Catalog = () => (
  <main class="mx-auto max-w-feed space-y-12 px-4 py-10">
    <h1 class="text-xl font-bold">部品カタログ</h1>
    <p class="text-sm text-ink-muted">ホバー、押下、フォーカスは、例を操作して確かめる。</p>

    <Section id="CMP-1" title="CMP-1 ボタン">
      <div class="flex flex-wrap items-center gap-4">
        <Ex name="primary hover pressed focus"><Button>投稿する</Button></Ex>
        <Ex name="secondary"><Button variant="secondary">再読み込み</Button></Ex>
        <Ex name="text"><Button variant="text">破棄</Button></Ex>
        <Ex name="small"><Button size="sm">投稿</Button></Ex>
        <Ex name="disabled"><Button disabled>投稿する</Button></Ex>
        <Ex name="busy"><Button busy>送信</Button></Ex>
        <Ex name="danger"><Button variant="danger">削除する</Button></Ex>
      </div>
    </Section>

    <Section id="CMP-2" title="CMP-2 投票">
      <div class="flex flex-wrap items-center gap-6">
        <Ex name="none hover focus"><LiveVote count={128} /></Ex>
        <Ex name="up"><Vote count="129" value="up" /></Ex>
        <Ex name="down"><Vote count="127" value="down" /></Ex>
        <Ex name="bouncing"><Vote count="129" value="up" bounce /></Ex>
        <Ex name="small"><LiveVote count={12} size="sm" /></Ex>
        <Ex name="long-count"><Vote count="1.2万" /></Ex>
      </div>
    </Section>

    <Section id="CMP-3" title="CMP-3 投稿カード">
      <div class="flex flex-col gap-4">
        <Ex name="read hover pressed focus">
          <PostCard href="#" community="ねこ部" communityHref="#" time="2時間前" title="うちの猫が段ボールから出てこない"
            excerpt="新しい箱を置いたら丸一日こもっています。皆さんの猫もそうですか？" votes="86" comments="23" />
        </Ex>
        <Ex name="unread new-comments">
          <PostCard unread href="#" community="自炊のコツ" communityHref="#" time="3分前" title="作り置きは何日まで大丈夫？"
            excerpt="日曜にまとめて作っていますが、木曜あたりが心配です。" votes="128" vote="up" comments="42" newComments="5" />
        </Ex>
        <Ex name="moderation-pending">
          <PostCard moderationPending href="#" community="自炊のコツ" communityHref="#" time="1分前" title="お弁当の作り置き、朝どこまで詰めていますか" votes="1" comments="0" />
        </Ex>
        <Ex name="no-community no-excerpt">
          <PostCard href="#" time="1日前" title="今週のおすすめを教えてください" votes="9" comments="4" />
        </Ex>
        <Ex name="long">
          <PostCard href="#" community="週末キャンプ" communityHref="#" time="5時間前"
            title="初めてのソロキャンプで持っていってよかったもの、持っていかなくてよかったもの、次は絶対に持っていくものを全部まとめてみたので、これから始める人の参考になればうれしいです"
            excerpt="寝袋、マット、ランタン、焚き火台、チェア、テーブル、クッカー、ガスバーナー、カトラリー、ウォータージャグ、クーラーボックス、着替え、雨具、救急セット、ヘッドライト、予備電池、ゴミ袋、軍手、ナイフ、まな板。"
            votes="1.2万" comments="3,456" />
        </Ex>
      </div>
    </Section>

    <Section id="CMP-4" title="CMP-4 新着の印">
      <div class="flex flex-wrap items-center gap-4">
        <Ex name="label"><NewBadge /></Ex>
        <Ex name="count"><NewBadge count="5" /></Ex>
      </div>
    </Section>

    <Section id="CMP-5" title="CMP-5 参加の切り替え">
      <div class="flex flex-wrap items-center gap-4">
        <Ex name="not-joined pressed focus"><LiveJoin name="ねこ部" /></Ex>
        <Ex name="joined"><LiveJoin joined name="自炊のコツ" /></Ex>
      </div>
    </Section>

    <Section id="CMP-6" title="CMP-6 並びの切り替え">
      <div class="flex flex-wrap items-center gap-6">
        <Ex name="new hover focus"><LiveSort /></Ex>
        <Ex name="top"><LiveSort value="top" /></Ex>
      </div>
    </Section>

    <Section id="CMP-7" title="CMP-7 アプリヘッダー">
      <div class="flex flex-col gap-4">
        <div class="rounded-md border border-line-soft"><Ex name="home with-post"><AppHeader heading="ホーム" postHref="#" /></Ex></div>
        <div class="rounded-md border border-line-soft"><Ex name="back"><AppHeader heading="c/ねこ部" back="#" /></Ex></div>
        <div class="rounded-md border border-line-soft">
          <Ex name="close with-action">
            <AppHeader heading="投稿の作成" close="#"><Button size="sm" disabled>投稿する</Button></AppHeader>
          </Ex>
        </div>
      </div>
    </Section>

    <Section id="CMP-8" title="CMP-8 下部タブ（モバイル幅のみ表示）">
      <div class="flex flex-col gap-4">
        <div class="relative h-20 overflow-hidden rounded-md border border-line-soft translate-x-0"><Ex name="home focus"><TabBar /></Ex></div>
        <div class="relative h-20 overflow-hidden rounded-md border border-line-soft translate-x-0"><Ex name="explore"><TabBar current="explore" /></Ex></div>
        <div class="relative h-20 overflow-hidden rounded-md border border-line-soft translate-x-0"><Ex name="none"><TabBar current="none" /></Ex></div>
      </div>
    </Section>

    <Section id="CMP-9" title="CMP-9 サイドバー（デスクトップ幅のみ表示）">
      <div class="flex flex-wrap gap-6">
        <Ex name="default unread hover focus"><Sidebar communities={SIDEBAR} /></Ex>
        <Ex name="empty"><Sidebar current="explore" communities={[]} /></Ex>
      </div>
    </Section>
  </main>
);

const root = document.getElementById("root");
if (root) render(<Catalog />, root);
