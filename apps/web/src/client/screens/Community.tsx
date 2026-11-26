// SCR-2 コミュニティ（FR-C-4、FR-C-5、FR-C-6、FR-C-8、FR-R-2、FR-R-4、FR-V-1、FR-M-8）
import { useEffect, useState } from "hono/jsx/dom";
import { AppHeader } from "../components/AppHeader";
import { JoinToggle } from "../components/JoinToggle";
import { Skeleton } from "../components/Skeleton";
import { type Sort, SortTabs } from "../components/SortTabs";
import { StateMessage } from "../components/StateMessage";
import { FeedLayout } from "../layout";
import { api } from "../lib/api";
import { type Community as CommunityData, type CommunityState, JOIN_FAILED, LEAVE_FAILED, useCommunity } from "../lib/community";
import { fixtureState } from "../lib/fixture";
import { type ListState, type Post, useEndOfList, usePostList } from "../lib/postList";
import { showToast } from "../lib/toast";
import { paths } from "../routes";
import { NotFound } from "./placeholders";
import { FeedTail, PostCards } from "./PostFeed";
import { byTop, communityPendingPost, communityPosts } from "./fixtures/posts";

/** 並びは画面を離れても保つ（SCR-1 と同じ） */
let lastSort: Sort = "new";

const FIXTURE_COMMUNITY: CommunityData = {
  id: "seed-cats",
  name: "ねこ部",
  description: "猫との暮らしの小さな発見を持ち寄る場所",
  joined: true,
  memberCount: 12480,
  todayPostCount: 8,
  unreadCount: 3,
  createdAt: "2026-01-01T00:00:00Z",
};

const fixtureCommunity = (state: string): CommunityState =>
  state === "loading"
    ? { status: "loading" }
    : { status: "ok", community: { ...FIXTURE_COMMUNITY, joined: !(state === "not-joined" || state === "join-failed") } };

const fixtureList = (state: string, sort: Sort): ListState => {
  const ok = (items: Post[], more: "idle" | "loading" | "error" = "idle") => ({
    status: "ok" as const,
    items: sort === "top" ? byTop(items) : items,
    hasNext: more !== "idle",
    page: 1,
    more,
  });
  switch (state) {
    case "loading":
      return { status: "loading" };
    case "error":
      return { status: "error" };
    case "empty":
      return ok([]);
    case "moderation-pending":
      return ok([communityPendingPost(), ...communityPosts()]);
    case "loading-more":
      return ok(communityPosts(), "loading");
    case "more-error":
      return ok(communityPosts(), "error");
    default:
      return ok(communityPosts());
  }
};

/** SCR-2/about：名前、説明1行、参加者数、参加の切り替え。取得に失敗したら出さない（feed がエラーを示す） */
const About = ({ state, onToggle }: { state: CommunityState; onToggle: () => void }) =>
  state.status === "error" ? null : (
  <section data-ui="SCR-2/about" class="mb-4 rounded-md border border-line-soft bg-surface-raised p-4">
    {state.status === "loading" ? (
      <div aria-busy="true">
        <Skeleton shape="row" count={1} />
      </div>
    ) : state.status === "ok" ? (
      <div>
        <div class="flex items-start gap-4">
          <div class="min-w-0 flex-1">
            <p class="text-xl font-bold">c/{state.community.name}</p>
            <p class="mt-1 text-base text-ink-muted">{state.community.description}</p>
            <p class="mt-2 text-sm text-ink-muted tabular-nums">参加者 {state.community.memberCount.toLocaleString("ja-JP")}人</p>
          </div>
          <JoinToggle joined={state.community.joined} communityName={state.community.name} onToggle={onToggle} />
        </div>
      </div>
    ) : null}
  </section>
);

export const Community = ({ communityId }: { communityId: string }) => {
  const fixture = fixtureState();
  const [sort, setSort] = useState<Sort>(lastSort);
  const changeSort = (s: Sort) => {
    lastSort = s;
    setSort(s);
  };
  const community = useCommunity(
    communityId,
    fixture ? () => fixtureCommunity(fixture) : null,
    fixture,
    fixture === "join-failed" || fixture === "leave-failed",
  );
  const { state, reload, loadMore, vote } = usePostList(
    `community:${communityId}:${sort}:${fixture ?? ""}`,
    (page) => api.api.communities[":id"].posts.$get({ param: { id: communityId }, query: { sort, page: String(page) } }),
    fixture ? () => fixtureList(fixture, sort) : null,
    false,
  );
  const endRef = useEndOfList(loadMore, state.status === "ok" && state.hasNext && state.more === "idle");

  // 固定データの join-failed、leave-failed は、失敗した直後の表示（トースト）を見せる
  useEffect(() => {
    if (fixture === "join-failed") showToast(JOIN_FAILED);
    if (fixture === "leave-failed") showToast(LEAVE_FAILED);
  }, [fixture]);

  if (community.state.status === "not-found") return <NotFound />;

  // 固定データの loading でも、モックと同じく名前を出す（実際の取得中は名前が分からない。waivers.md）
  const c = community.state.status === "ok" ? community.state.community : fixture ? FIXTURE_COMMUNITY : null;
  // コミュニティか一覧の取得に失敗したら、feed の代わりにエラー
  const failed = state.status === "error" || community.state.status === "error";
  const empty = state.status === "ok" && state.items.length === 0;
  const retry = () => {
    community.reload();
    reload();
  };

  let feed;
  if (failed) {
    feed = (
      <StateMessage tone="error" actionLabel="再読み込み" onAction={retry}>
        コミュニティを読み込めませんでした。再読み込みしてください。
      </StateMessage>
    );
  } else if (state.status === "loading") {
    feed = (
      <div aria-busy="true">
        <Skeleton count={3} />
      </div>
    );
  } else if (empty) {
    feed = (
      <StateMessage actionLabel="最初の投稿をする" actionHref={paths.submitTo(communityId)}>
        まだ投稿がありません。最初の話題を立ててみましょう。
      </StateMessage>
    );
  } else if (state.status === "ok") {
    feed = (
      <>
        <div class="flex flex-col gap-4">
          <PostCards items={state.items} onVote={vote} showCommunity={false} />
        </div>
        <FeedTail more={state.more} onRetry={loadMore} endRef={endRef} />
      </>
    );
  }

  return (
    <FeedLayout
      screen="SCR-2"
      header={<AppHeader heading={c ? `c/${c.name}` : "コミュニティ"} back={paths.home} postHref={paths.submitTo(c?.id ?? communityId)} />}
      sidebarCurrent={c?.id ?? communityId}
      sidebarFixture={fixture === "not-joined" || fixture === "join-failed" ? { without: FIXTURE_COMMUNITY.id } : fixture === "empty" ? "read" : undefined}
      tab="home"
      mainClass="mx-auto w-full min-w-0 max-w-feed pt-4 pb-28 lg:pb-12"
      ready={state.status !== "loading" && community.state.status !== "loading"}
    >
      <About state={community.state} onToggle={community.toggle} />
      {!failed && !empty && (
        <div data-ui="SCR-2/sort" class="mb-3">
          <SortTabs value={sort} onChange={changeSort} />
        </div>
      )}
      <section data-ui="SCR-2/feed" aria-label="投稿の一覧">
        {feed}
      </section>
    </FeedLayout>
  );
};
