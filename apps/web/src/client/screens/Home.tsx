// SCR-1 ホーム（FR-H-1、FR-H-2、FR-H-3、FR-R-2、FR-R-4、FR-V-1、FR-M-8）
import { useEffect, useState } from "hono/jsx/dom";
import { AppHeader } from "../components/AppHeader";
import { PostCard } from "../components/PostCard";
import { Skeleton } from "../components/Skeleton";
import { type Sort, SortTabs } from "../components/SortTabs";
import { StateMessage } from "../components/StateMessage";
import { FeedLayout } from "../layout";
import { api } from "../lib/api";
import { fixtureState } from "../lib/fixture";
import { compactCount, excerptOf, relativeTime } from "../lib/format";
import { useMyCommunities } from "../lib/myCommunities";
import { type ListState, type Post, usePostList } from "../lib/postList";
import { showToast } from "../lib/toast";
import { toVoteValue, VOTE_FAILED } from "../lib/vote";
import { paths } from "../routes";
import { byTop, caughtUpPosts, homePosts, longPosts, pendingPost } from "./fixtures/posts";

/** 並びは画面を離れても保つ（戻ったときに同じ一覧を出す。UI-16） */
let lastSort: Sort = "new";

const fixtureList = (state: string, sort: Sort): ListState => {
  const ok = (items: Post[]) => ({ status: "ok" as const, items: sort === "top" ? byTop(items) : items });
  switch (state) {
    case "loading":
      return { status: "loading" };
    case "error":
      return { status: "error" };
    case "empty":
      return ok([]);
    case "caught-up":
      return ok(caughtUpPosts());
    case "long":
      return ok(longPosts());
    case "moderation-pending":
      return ok([pendingPost(), ...homePosts()]);
    default:
      return ok(homePosts());
  }
};

export const PostCards = ({ items, onVote, showCommunity = true }: { items: Post[]; onVote: (p: Post, v: 1 | -1) => void; showCommunity?: boolean }) => (
  <>
    {items.map((p) => (
      <PostCard
        key={p.id}
        href={paths.post(p.community.name, p.id)}
        community={showCommunity ? p.community.name : undefined}
        communityHref={paths.community(p.community.name)}
        time={relativeTime(p.createdAt)}
        title={p.title}
        excerpt={excerptOf(p.body) || undefined}
        votes={compactCount(p.score)}
        vote={toVoteValue(p.myVote)}
        comments={compactCount(p.commentCount)}
        newComments={p.newCommentCount > 0 ? compactCount(p.newCommentCount) : undefined}
        unread={p.unread}
        moderationPending={p.moderation === "pending"}
        onVote={(dir) => onVote(p, dir === "up" ? 1 : -1)}
      />
    ))}
  </>
);

export const Home = () => {
  const fixture = fixtureState();
  const [sort, setSort] = useState<Sort>(lastSort);
  const changeSort = (s: Sort) => {
    lastSort = s;
    setSort(s);
  };
  const { state, reload, vote } = usePostList(
    `home:${sort}:${fixture ?? ""}`,
    () => api.api.home.posts.$get({ query: { sort, page: "1" } }),
    fixture ? () => fixtureList(fixture, sort) : null,
    fixture === "vote-failed",
  );
  const { list: communities, failed: communitiesFailed } = useMyCommunities(fixture === "empty");

  // 固定データの vote-failed は、投票に失敗した直後の表示（トースト）を見せる
  useEffect(() => {
    if (fixture === "vote-failed") showToast(VOTE_FAILED);
  }, [fixture]);

  const noPosts = state.status === "ok" && state.items.length === 0;
  const noCommunities = noPosts && communities?.length === 0;
  // 投稿が0件のときは、参加中の一覧が届くまで空か読み終えたかを決められない
  const waiting = noPosts && communities === null && !communitiesFailed;

  let feed;
  if (state.status === "loading" || waiting) {
    feed = (
      <div aria-busy="true">
        <Skeleton count={3} />
      </div>
    );
  } else if (state.status === "error" || (noPosts && communitiesFailed)) {
    feed = (
      <StateMessage tone="error" actionLabel="再読み込み" onAction={reload}>
        投稿を読み込めませんでした。通信状況を確かめて、再読み込みしてください。
      </StateMessage>
    );
  } else if (noCommunities) {
    feed = (
      <StateMessage actionLabel="コミュニティを探す" actionHref={paths.explore}>
        参加中のコミュニティはまだありません。気になるコミュニティに参加すると、ここに新着が届きます。
      </StateMessage>
    );
  } else {
    // 未読がなければ先頭に「読み終えた」を出す（参加中はあるが投稿がないときも同じ）
    const caughtUp = !state.items.some((p) => p.unread);
    feed = (
      <div class="flex flex-col gap-4">
        {caughtUp && <StateMessage tone="done">新着はすべて読みました</StateMessage>}
        <PostCards items={state.items} onVote={vote} />
      </div>
    );
  }

  return (
    <FeedLayout
      screen="SCR-1"
      header={<AppHeader heading="ホーム" postHref={paths.submit} />}
      sidebarCurrent="home"
      tab="home"
      emptySidebar={fixture === "empty"}
      mainClass="mx-auto w-full min-w-0 max-w-feed pt-3 pb-28 lg:pb-12"
      ready={state.status !== "loading" && !waiting}
    >
      {!noCommunities && (
        <div data-ui="SCR-1/sort" class="mb-3">
          <SortTabs value={sort} onChange={changeSort} />
        </div>
      )}
      <section data-ui="SCR-1/feed" aria-label="投稿の一覧">
        {feed}
      </section>
    </FeedLayout>
  );
};
