// CMP-3 投稿カード（UI-14, UI-15, UI-22, UI-27, UI-38, UI-44）
import { Icon } from "./icons";
import { NewBadge } from "./NewBadge";
import { PendingBadge } from "./PendingBadge";
import { Vote, type VoteValue } from "./Vote";

export type PostCardProps = {
  href: string;
  community?: string;
  communityHref?: string;
  time: string;
  title: string;
  excerpt?: string;
  votes: string;
  vote?: VoteValue;
  comments: string;
  newComments?: string;
  unread?: boolean;
  moderationPending?: boolean;
  onVote?: (direction: "up" | "down") => void;
  class?: string;
};

export const PostCard = (p: PostCardProps) => (
  <article
    data-ui="CMP-3"
    class={`group relative rounded-md border border-line-soft bg-surface-raised px-4 pt-3 pb-1 transition-colors duration-(--duration-fast) ease-out hover:border-line active:bg-surface-subtle ${p.class ?? ""}`}
  >
    <div data-ui="CMP-3/meta" class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
      {p.unread && <NewBadge />}
      {/* コミュニティ名だけを1行で省略し、「・ 経過時間」は折り返さない（CMP-3 の長い内容） */}
      <span class="flex max-w-full min-w-0 items-center gap-x-2">
        {p.community && (
          <>
            <a href={p.communityHref ?? "#"} class="relative z-10 block min-h-6 min-w-0 truncate leading-6 font-bold text-ink hover:underline">
              c/{p.community}
            </a>
            <span aria-hidden="true">・</span>
          </>
        )}
        <span class="shrink-0 whitespace-nowrap">{p.time}</span>
      </span>
      {p.moderationPending && <PendingBadge />}
    </div>
    <h2 data-ui="CMP-3/title" class={`mt-1 text-lg ${p.unread ? "font-bold" : "font-normal"} text-ink line-clamp-3`}>
      <a href={p.href} class="rounded-sm hover:underline after:absolute after:inset-0 after:rounded-md">
        {p.title}
      </a>
    </h2>
    {p.excerpt && (
      <p data-ui="CMP-3/excerpt" class="mt-1 max-w-measure text-base text-ink-muted line-clamp-2">
        {p.excerpt}
      </p>
    )}
    <div data-ui="CMP-3/actions" class="relative z-10 mt-1 -ml-3 flex w-fit flex-wrap items-center gap-x-3">
      <Vote count={p.votes} value={p.vote} onVote={p.onVote} />
      <a href={p.href} class="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm text-ink-muted hover:bg-surface-subtle tabular-nums">
        {Icon.comment()}
        <span>
          {p.comments}
          <span class="sr-only">件のコメント</span>
        </span>
      </a>
      {p.newComments && <NewBadge class="mb-2 ml-3 md:mb-0 md:ml-0" count={p.newComments} />}
    </div>
  </article>
);
