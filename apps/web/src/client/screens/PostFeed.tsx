// 投稿の一覧の描画（SCR-1/feed、SCR-2/feed で共通）
import { PostCard } from "../components/PostCard";
import { Skeleton } from "../components/Skeleton";
import { StateMessage } from "../components/StateMessage";
import { compactCount, excerptOf, relativeTime } from "../lib/format";
import type { Loaded, Post } from "../lib/postList";
import { toVoteValue } from "../lib/vote";
import { paths } from "../routes";

export const PostCards = ({ items, onVote, showCommunity = true }: { items: Post[]; onVote: (p: Post, v: 1 | -1) => void; showCommunity?: boolean }) => (
  <>
    {items.map((p) => (
      <PostCard
        key={p.id}
        href={paths.post(p.community.id, p.id)}
        community={showCommunity ? p.community.name : undefined}
        communityHref={paths.community(p.community.id)}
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

/** 一覧の末尾：続きの取得中（loading-more）、失敗（more-error）、末尾の番兵 */
export const FeedTail = ({ more, onRetry, endRef }: { more: Loaded["more"]; onRetry: () => void; endRef: (el: Element | null) => void }) => (
  <>
    {more === "loading" && (
      <div class="mt-4" aria-busy="true">
        <Skeleton count={1} />
      </div>
    )}
    {more === "error" && (
      <div class="mt-4">
        <StateMessage tone="error" actionLabel="再読み込み" onAction={onRetry}>
          続きを読み込めませんでした。
        </StateMessage>
      </div>
    )}
    {/* 末尾が見えたら続きを読む */}
    <div ref={endRef} aria-hidden="true" />
  </>
);
