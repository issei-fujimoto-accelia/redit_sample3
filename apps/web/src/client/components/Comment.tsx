// CMP-14 コメント（UI-2, UI-3, UI-15, UI-30, UI-39, UI-40, UI-44, UI-45）
import type { Child } from "hono/jsx";
import { AiBadge } from "./AiBadge";
import { Button } from "./Button";
import { NewBadge } from "./NewBadge";
import { PendingBadge } from "./PendingBadge";
import { Vote, type VoteValue } from "./Vote";

/** 深さごとの線の色。5段目以降は同じ色（SPA は5段目以降を畳む） */
const RAIL: Record<number, string> = {
  1: "border-heat",
  2: "border-cool",
  3: "border-depth-green",
  4: "border-depth-amber",
  5: "border-depth-gray",
};

export type CommentProps = {
  depth: number;
  author?: string;
  time?: string;
  votes?: string;
  vote?: VoteValue;
  body?: string;
  isNew?: boolean;
  /** 新着へ移動した直後の背景（UI-30）。消すのは呼ぶ側 */
  glow?: boolean;
  /** 畳んだ返信の数 */
  more?: number;
  replying?: boolean;
  sending?: boolean;
  ai?: boolean;
  model?: string;
  own?: boolean;
  moderationPending?: boolean;
  deleted?: boolean;
  id?: string;
  onVote?: (direction: "up" | "down") => void;
  onReply?: () => void;
  onDelete?: () => void;
  onMore?: () => void;
  /** AI の返信の待ち（waiting：作成中、late：届いていない）。FR-A-9 */
  aiPending?: "waiting" | "late";
  /** 返信の入力（画面が渡す。SCR-3/reply） */
  replyForm?: Child;
  children?: Child;
};

export const Comment = (p: CommentProps) => {
  const depth = Math.min(p.depth, 5);
  const deleted = Boolean(p.deleted);
  const own = Boolean(p.own) && !deleted;
  const name = deleted ? "削除されたコメント" : p.ai ? "AI のコメント" : `${p.author}のコメント`;
  const linkButton = "inline-flex min-h-11 items-center rounded-full px-3 text-sm";
  return (
    <li data-ui="CMP-14" id={p.id} aria-label={name} class="list-none">
      <article class={`relative border-l-2 pl-3 ${RAIL[depth]}`}>
        <span data-ui="CMP-14/rail" aria-hidden="true" class="sr-only" />
        <div
          class={`rounded-md px-2 py-2 transition-colors duration-(--duration-glow) ease-out ${p.glow ? "bg-heat-subtle" : ""} ${p.replying ? "bg-surface-subtle" : ""} ${p.sending ? "opacity-60" : ""}`}
        >
          <div data-ui="CMP-14/meta" class="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            {p.isNew && <NewBadge />}
            {!deleted &&
              (p.ai ? (
                <>
                  <AiBadge model={p.model} />
                  <span aria-hidden="true">・</span>
                </>
              ) : (
                <>
                  <span class="font-bold text-ink">{p.author}</span>
                  <span aria-hidden="true">・</span>
                </>
              ))}
            <span>{p.sending ? "送信中" : p.time}</span>
            {p.moderationPending && <PendingBadge />}
          </div>
          <div data-ui="CMP-14/body" class={`mt-1 max-w-measure text-base ${deleted ? "text-ink-muted" : "text-ink"}`}>
            {deleted ? "このコメントは削除されました" : p.body}
          </div>
          {!deleted && (
            <div data-ui="CMP-14/actions" class="-ml-3 flex items-center gap-1">
              <Vote size="sm" count={p.votes ?? "0"} value={p.vote} onVote={p.onVote} />
              <button
                type="button"
                class={`${linkButton} ${p.replying ? "font-bold text-primary" : "text-ink-muted hover:bg-surface-subtle"}`}
                onClick={p.onReply}
              >
                返信
              </button>
              {own && (
                <Button variant="text" size="sm" onClick={p.onDelete}>
                  削除
                </Button>
              )}
            </div>
          )}
          {p.aiPending && !deleted && (
            <p data-ui="CMP-14/ai-pending" role="status" class="mt-1 flex items-center gap-2 text-sm text-ink-muted">
              <AiBadge />
              {p.aiPending === "late" ? "AI の返信はまだ届いていません。少し後に開き直すと表示されます。" : "AI が返信を作成中です"}
            </p>
          )}
          {!deleted && p.replyForm}
        </div>
        {p.children && <ol class="mt-1 flex flex-col gap-1">{p.children}</ol>}
        {p.more ? (
          <div class="mt-1">
            <Button variant="text" size="sm" onClick={p.onMore}>
              続きの返信 {String(p.more)}件
            </Button>
          </div>
        ) : null}
      </article>
    </li>
  );
};
