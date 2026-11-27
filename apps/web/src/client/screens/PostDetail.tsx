// SCR-3 投稿の詳細（FR-P-3、FR-P-4、FR-P-5、FR-K-1、FR-K-2、FR-K-4、FR-K-5、FR-K-6、FR-R-3、FR-R-6、FR-V-1、FR-S-1、FR-A-9、FR-M-5、FR-M-8）
import { useEffect, useRef, useState } from "hono/jsx/dom";
import { AiBadge } from "../components/AiBadge";
import { AppHeader } from "../components/AppHeader";
import { Button } from "../components/Button";
import { Comment } from "../components/Comment";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { NewBadge } from "../components/NewBadge";
import { PendingBadge } from "../components/PendingBadge";
import { Skeleton } from "../components/Skeleton";
import { StateMessage } from "../components/StateMessage";
import { Vote } from "../components/Vote";
import { PageLayout } from "../layout";
import { api } from "../lib/api";
import {
  ancestorsOf,
  type CommentNode,
  countDescendants,
  findComment,
  insertComment,
  newCommentIds,
  type PostDetail as Post,
  removeComment,
  updateComment,
} from "../lib/commentTree";
import { fixtureState } from "../lib/fixture";
import { compactCount, relativeTime } from "../lib/format";
import { rejectedCategory } from "../lib/moderation";
import { invalidateMyCommunities } from "../lib/myCommunities";
import { optimistic } from "../lib/optimistic";
import { type DetailState, type SummaryState, usePostDetail, useSummary } from "../lib/postDetail";
import { patchPost, removePostFromLists } from "../lib/postList";
import { goBack } from "../lib/router";
import { showToast } from "../lib/toast";
import { applyVote, toVoteValue, VOTE_FAILED } from "../lib/vote";
import { paths } from "../routes";
import { aiWaitingComment, FIXTURE_SUMMARY, fixturePost, fullComments, longComments, noNewComments, ownComments } from "./fixtures/postDetail";
import { CommentForm, type SendResult } from "./CommentForm";
import { NotFound } from "./placeholders";

const DELETE_FAILED = "削除できませんでした。もう一度お試しください。";
const COMPOSER_INPUT = "composer-input";
const REPLY_INPUT = "reply-input";
const FIXTURE_TEXT = "冷凍の日付はマスキングテープに書いています";
/** AI の返信を待つ間隔と回数（3秒おきに30秒まで。ARCHITECTURE 4.4） */
const AI_POLL_MS = 3000;
const AI_POLL_TRIES = 10;

/** モデル名は提供元の接頭辞（@cf/meta/ など）を除いて出す（CMP-15 の model） */
const shortModel = (m: string | null) => (m ? m.replace(/^@cf\/[^/]+\//, "") : undefined);

const fixtureDetail = (state: string): DetailState => {
  switch (state) {
    case "loading":
      return { status: "loading" };
    case "error":
      return { status: "error" };
    case "no-comments":
      return { status: "ok", post: { ...fixturePost(), commentCount: 0, newCommentCount: 0 }, comments: [] };
    case "no-new":
      return { status: "ok", post: fixturePost(), comments: noNewComments() };
    case "no-summary":
      // コメントが5件未満なので要約を出さない
      return { status: "ok", post: { ...fixturePost(), commentCount: 3, newCommentCount: 0 }, comments: noNewComments() };
    case "long":
      return { status: "ok", post: fixturePost({ long: true }), comments: longComments() };
    case "moderation-pending":
      return { status: "ok", post: fixturePost({ pending: true }), comments: ownComments("own") };
    case "own":
    case "delete-confirm":
      return { status: "ok", post: fixturePost({ own: true }), comments: ownComments("own") };
    case "deleted-comment":
      return { status: "ok", post: fixturePost(), comments: ownComments("deleted") };
    case "sending": {
      const comments = insertComment(fullComments(), "fc-taro", {
        ...sendingNode("冷凍の日付はマスキングテープに書いています", "fc-taro", 3),
      });
      return { status: "ok", post: fixturePost(), comments };
    }
    case "ai-requested":
    case "ai-late":
      return { status: "ok", post: fixturePost(), comments: [...fullComments(), aiWaitingComment(state === "ai-late" ? 1 : 0)] };
    default:
      return { status: "ok", post: fixturePost(), comments: fullComments() };
  }
};

const fixtureSummary = (state: string): SummaryState =>
  state === "summary-loading"
    ? { status: "loading" }
    : ["loading", "error", "no-comments", "no-summary", "summary-failed"].includes(state)
      ? { status: "hidden" }
      : { status: "ok", text: FIXTURE_SUMMARY };

let tmpSeq = 0;
/** 送信中の仮のコメント（結果を待たずに追加する。UI-18） */
const sendingNode = (body: string, parentId: string | null, depth: number): CommentNode => ({
  id: `sending-${++tmpSeq}`,
  parentId,
  depth,
  body,
  deleted: false,
  author: { name: "あなた", isMe: true },
  isAi: false,
  aiModel: null,
  score: 0,
  myVote: 0,
  moderation: "passed",
  isNew: false,
  createdAt: new Date().toISOString(),
  replies: [],
});

/** 本文を段落に分ける（空行で区切る。段落の中の改行は保つ） */
const Paragraphs = ({ text }: { text: string }) => (
  <div class="mt-3 max-w-measure space-y-3 text-base">
    {text
      .split(/\n{2,}/)
      .filter((t) => t.trim())
      .map((t) => (
        <p class="whitespace-pre-line">{t}</p>
      ))}
  </div>
);

type Res = { ok: boolean; status: number; json(): Promise<unknown> };
type Confirm = { kind: "post" } | { kind: "comment"; id: string } | null;

export const PostDetail = ({ communityId, id }: { communityId: string; id: string }) => {
  const fixture = fixtureState();
  const { state, setState, reload, refresh } = usePostDetail(id, fixture ? () => fixtureDetail(fixture) : null, fixture);
  const ok = state.status === "ok" ? state : null;
  /** 取り直しの応答を受けたときの、今のコメントの木（古い closure を使わない） */
  const latestComments = useRef<CommentNode[]>([]);
  latestComments.current = ok?.comments ?? [];
  const summary = useSummary(id, ok ? ok.post.commentCount : null, fixture ? fixtureSummary(fixture) : null);

  // 返信の入力（SCR-3/reply）を開いているコメント
  const startReplying = fixture === "replying" || fixture === "sending" || fixture === "send-failed";
  const [replyTo, setReplyTo] = useState<{ id: string; name: string; ai: boolean } | null>(
    startReplying ? { id: "fc-taro", name: "taro", ai: false } : null,
  );
  // AI の返信を待っているコメント（FR-A-9）
  const [aiPending, setAiPending] = useState<Record<string, "waiting" | "late">>(
    fixture === "ai-requested" ? { "fc-ai-wait": "waiting" } : fixture === "ai-late" ? { "fc-ai-wait": "late" } : {},
  );
  /** コメントごとの取り直しの止め方。画面を離れたら、すべて止める */
  const polls = useRef(new Map<string, () => void>());
  useEffect(() => () => polls.current.forEach((stop) => stop()), []);
  const stopWaiting = (commentId: string) => {
    polls.current.get(commentId)?.();
    polls.current.delete(commentId);
    setAiPending(({ [commentId]: _, ...rest }) => rest);
  };

  // コメントのツリーの表示
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [glowId, setGlowId] = useState<string | null>(null);
  const lastJump = useRef(-1);
  /** 送信中の投票。同じ対象への連打は、応答の取り違えと戻しの競合を避けるため受け付けない */
  const voting = useRef(new Set<string>());
  const [confirm, setConfirm] = useState<Confirm>(fixture === "delete-confirm" ? { kind: "comment", id: "fc-own" } : null);
  const [deletingPost, setDeletingPost] = useState(false);

  // 固定データの失敗の状態は、失敗した直後の表示（トースト）を見せる
  useEffect(() => {
    if (fixture === "vote-failed") showToast(VOTE_FAILED);
    if (fixture === "delete-failed") showToast(DELETE_FAILED);
  }, [fixture]);

  if (state.status === "not-found") return <NotFound />;

  const setComments = (f: (c: CommentNode[]) => CommentNode[]) =>
    setState((s) => (s.status === "ok" ? { ...s, comments: f(s.comments) } : s));
  /** 投稿の値を変え、前回の一覧にも反映する。関数を渡すと今の値から計算する */
  const setPost = (fields: Partial<Post> | ((p: Post) => Partial<Post>)) =>
    setState((s) => {
      if (s.status !== "ok") return s;
      const next = typeof fields === "function" ? fields(s.post) : fields;
      if (!fixture) patchPost(id, next);
      return { ...s, post: { ...s.post, ...next } };
    });
  /** 投票の送信を1つずつにする */
  const once = (key: string, run: () => Promise<void>) => {
    if (voting.current.has(key)) return;
    voting.current.add(key);
    void run().finally(() => voting.current.delete(key));
  };
  const fake = (fail: boolean, body: unknown = {}) =>
    fail ? Promise.reject(new Error("fixture")) : Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));

  // 投票（FR-V-1）。結果を待たずに変え、失敗したら戻す（UI-18）
  const votePost = (value: 1 | -1) => {
    if (!ok) return;
    const before = { score: ok.post.score, myVote: ok.post.myVote };
    const next = applyVote(before, value);
    once("post", () => optimistic<Res>({
      apply: () => setPost(next),
      rollback: () => setPost(before),
      request: () => (fixture ? fake(fixture === "vote-failed", next) : api.api.votes.$post({ json: { targetType: "post", targetId: id, value } })),
      failMessage: VOTE_FAILED,
      onSuccess: async (res) => setPost((await res.json()) as typeof next),
    }));
  };
  const voteComment = (c: CommentNode, value: 1 | -1) => {
    const before = { score: c.score, myVote: c.myVote };
    const next = applyVote(before, value);
    once(c.id, () => optimistic<Res>({
      apply: () => setComments((t) => updateComment(t, c.id, next)),
      rollback: () => setComments((t) => updateComment(t, c.id, before)),
      request: () =>
        fixture ? fake(fixture === "vote-failed", next) : api.api.votes.$post({ json: { targetType: "comment", targetId: c.id, value } }),
      failMessage: VOTE_FAILED,
      onSuccess: async (res) => {
        const body = (await res.json()) as typeof next;
        setComments((t) => updateComment(t, c.id, body));
      },
    }));
  };

  // 次の新着へ（FR-R-6、UI-30）。畳んだ返信の中なら開き、移った先を一度だけ示す
  const newIds = ok ? newCommentIds(ok.comments) : [];
  const jumpToNext = () => {
    if (!ok || newIds.length === 0) return;
    lastJump.current = (lastJump.current + 1) % newIds.length;
    const target = newIds[lastJump.current];
    setExpanded((s) => new Set([...s, ...ancestorsOf(ok.comments, target)]));
    requestAnimationFrame(() => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(`comment-${target}`)?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
      setGlowId(target);
      setTimeout(() => setGlowId((g) => (g === target ? null : g)), 1200);
    });
  };

  // 返信（FR-K-2、FR-K-6）。押したコメントの直下に入力欄を開く（UI-17）
  const startReply = (c: CommentNode) => {
    setReplyTo({ id: c.id, name: c.author?.name ?? "", ai: c.isAi });
    requestAnimationFrame(() => document.getElementById(REPLY_INPUT)?.focus());
  };

  /**
   * AI の返信を待つ（FR-A-9）。3秒おきに30秒まで、返信だけを取り直す（既読の時刻は動かさない）。
   * 届いたら返信として足し、届かなければ開き直すよう案内する
   */
  const waitForAi = (commentId: string) => {
    polls.current.get(commentId)?.();
    setAiPending((m) => ({ ...m, [commentId]: "waiting" }));
    if (fixture) return;
    let tries = 0;
    let stopped = false;
    // 画面を外しても後始末が呼ばれないことがある（main.tsx）。パスが変わったら止める
    const path = location.pathname;
    const left = () => location.pathname !== path;
    let timer: ReturnType<typeof setTimeout> | undefined;
    polls.current.set(commentId, () => {
      stopped = true;
      clearTimeout(timer);
    });
    const poll = async () => {
      tries++;
      try {
        if (left()) return;
        const res = await api.api.comments[":id"].replies.$get({ param: { id: commentId } });
        if (stopped || left()) return;
        if (res.status === 404) {
          // コメントが削除か非表示になった。AI は返信しないので、待つのをやめる
          stopWaiting(commentId);
          return;
        }
        if (res.ok) {
          const { items } = (await res.json()) as { items: CommentNode[] };
          if (stopped) return;
          // まだ木にない AI の返信だけを足し、足した数だけコメント数を増やす
          const added = items.filter((c) => c.isAi && !findComment(latestComments.current, c.id));
          if (items.some((c) => c.isAi)) {
            if (added.length > 0) {
              setComments((t) => added.reduce((acc, c) => insertComment(acc, commentId, { ...c, replies: [] }), t));
              setPost((p) => ({ commentCount: p.commentCount + added.length }));
              // 5段目のコメントへの返信でも見えるように開く
              setExpanded((s) => new Set([...s, commentId]));
            }
            stopWaiting(commentId);
            return;
          }
        }
      } catch {
        // 次の回にもう一度取る
      }
      if (stopped) return;
      if (tries >= AI_POLL_TRIES) {
        polls.current.delete(commentId);
        setAiPending((m) => ({ ...m, [commentId]: "late" }));
      } else timer = setTimeout(poll, AI_POLL_MS);
    };
    timer = setTimeout(poll, AI_POLL_MS);
  };

  /** 送信（FR-K-1、FR-K-2）。結果を待たずに追加し、失敗したら取り除く。入力は CommentForm が保つ */
  const submitComment = async (body: string, parentId: string | null): Promise<SendResult> => {
    if (!ok) return { kind: "cancelled" };
    const parent = parentId ? findComment(ok.comments, parentId) : null;
    if (parentId && !parent) {
      // 返信先が消えた（削除された）
      setReplyTo(null);
      return { kind: "cancelled" };
    }
    const temp = sendingNode(body, parent?.id ?? null, (parent?.depth ?? 0) + 1);
    setComments((t) => insertComment(t, temp.parentId, temp));
    // 畳んだ返信の中へ送ったときも、追加したコメントが見えるように開く
    if (parent) setExpanded((s) => new Set([...s, ...ancestorsOf(ok.comments, parent.id), parent.id]));
    try {
      const res = fixture
        ? await fake(false, { comment: { ...temp, id: `sent-${temp.id}` }, aiRequested: body.includes("@ai") })
        : await api.api.posts[":id"].comments.$post({ param: { id }, json: { body, parentId: temp.parentId } });
      if (res.status === 422) {
        // モデレーションで拒否された（同期方式）。追加したコメントを取り除く（UI-43）
        setComments((t) => removeComment(t, temp.id));
        return { kind: "rejected", category: rejectedCategory(await res.json()) };
      }
      if (!res.ok) throw new Error(String(res.status));
      const { comment, aiRequested } = (await res.json()) as { comment: CommentNode; aiRequested: boolean };
      setComments((t) => updateComment(t, temp.id, { ...comment, replies: [] }));
      setPost((p) => ({ commentCount: p.commentCount + 1 }));
      // 送った返信の入力欄だけを閉じる（その間に別のコメントで開いた欄は閉じない）
      if (parentId) setReplyTo((r) => (r?.id === parentId ? null : r));
      if (aiRequested) waitForAi(comment.id);
      setGlowId(comment.id);
      setTimeout(() => setGlowId((g) => (g === comment.id ? null : g)), 1200);
      return { kind: "ok" };
    } catch {
      setComments((t) => removeComment(t, temp.id));
      return { kind: "failed" };
    }
  };

  // 削除（FR-P-4、FR-K-4、UI-45）。確認を1回出す
  const confirmDelete = async () => {
    if (!ok || !confirm) return;
    if (confirm.kind === "post") {
      // 投稿は応答を待ち、成功したら来た一覧へ戻る
      setDeletingPost(true);
      try {
        const res = fixture ? await fake(fixture === "delete-failed") : await api.api.posts[":id"].$delete({ param: { id } });
        if (!res.ok) throw new Error(String(res.status));
        removePostFromLists(id);
        invalidateMyCommunities();
        setConfirm(null);
        goBack(paths.community(communityId));
        showToast("投稿を削除しました", "info");
      } catch {
        setConfirm(null);
        showToast(DELETE_FAILED);
      } finally {
        setDeletingPost(false);
      }
      return;
    }
    // コメントは結果を待たずに消すか本文を伏せ、失敗したら戻す
    const before = ok.comments;
    const commentId = confirm.id;
    setConfirm(null);
    // 消すコメントか、その返信に開いている入力欄は閉じる。AI の返信も待たない
    if (replyTo && (replyTo.id === commentId || ancestorsOf(ok.comments, replyTo.id).includes(commentId))) setReplyTo(null);
    if (aiPending[commentId]) stopWaiting(commentId);
    void optimistic<Res>({
      apply: () => {
        setComments((t) => removeComment(t, commentId));
        // 表示するコメントの数（削除済みは数えない）から1件引く
        setPost((p) => ({ commentCount: Math.max(0, p.commentCount - 1) }));
      },
      rollback: () => {
        // 固定データは元に戻す。API ではほかの操作も反映した今の状態を取り直す
        if (fixture) setComments(() => before);
        else refresh();
      },
      request: () => (fixture ? fake(fixture === "delete-failed") : api.api.comments[":id"].$delete({ param: { id: commentId } })),
      failMessage: DELETE_FAILED,
    });
  };

  const renderComment = (c: CommentNode) => {
    // 5段より深い返信は「続きの返信 N件」に畳む。開いたら、その下はすべて出す
    const folded = c.depth === 5 && c.replies.length > 0 && !expanded.has(c.id);
    // 送信中のコメントは、まだ削除できない
    const sending = c.id.startsWith("sending-");
    return (
      <Comment
        key={c.id}
        id={`comment-${c.id}`}
        depth={c.depth}
        author={c.author?.name}
        time={c.deleted ? undefined : relativeTime(c.createdAt)}
        votes={compactCount(c.score)}
        vote={toVoteValue(c.myVote)}
        body={c.body ?? undefined}
        isNew={c.isNew}
        glow={glowId === c.id}
        more={folded ? countDescendants(c) : undefined}
        replying={replyTo?.id === c.id}
        sending={sending}
        ai={c.isAi}
        model={shortModel(c.aiModel)}
        own={c.author?.isMe && !sending}
        moderationPending={c.moderation === "pending"}
        deleted={c.deleted}
        onVote={(dir) => voteComment(c, dir === "up" ? 1 : -1)}
        onReply={() => startReply(c)}
        onDelete={() => setConfirm({ kind: "comment", id: c.id })}
        onMore={() => setExpanded((s) => new Set([...s, c.id]))}
        aiPending={aiPending[c.id]}
        replyForm={
          replyTo?.id === c.id ? (
            <CommentForm
              key={c.id}
              variant="reply"
              inputId={REPLY_INPUT}
              placeholder={replyTo.ai ? "AI に返信" : `${replyTo.name} さんに返信（@ai で AI に聞けます）`}
              initial={
                fixture === "sending"
                  ? { text: FIXTURE_TEXT, send: "sending" }
                  : fixture === "send-failed"
                    ? { text: FIXTURE_TEXT, send: "failed" }
                    : undefined
              }
              onSubmit={(body) => submitComment(body, c.id)}
              onCancel={() => setReplyTo(null)}
            />
          ) : undefined
        }
      >
        {!folded && c.replies.length > 0 ? c.replies.map(renderComment) : undefined}
      </Comment>
    );
  };

  const post = ok?.post;

  return (
    <PageLayout
      screen="SCR-3"
      header={<AppHeader heading={post ? `c/${post.community.name}` : fixture ? "c/自炊のコツ" : "投稿"} back={paths.community(communityId)} />}
      mainClass="mx-auto w-full max-w-feed px-4 pt-4 pb-44 lg:pb-12"
      ready={state.status !== "loading"}
      after={
        <ConfirmDialog
          open={confirm !== null}
          busy={deletingPost}
          message="削除すると元に戻せません。削除しますか？"
          confirmLabel="削除する"
          onConfirm={confirmDelete}
          onCancel={() => setConfirm(null)}
        />
      }
    >
      <section data-ui="SCR-3/post">
        {post ? (
          <article>
            <p class="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
              <a href={paths.community(post.community.id)} class="inline-flex min-h-6 items-center font-bold text-ink hover:underline">
                c/{post.community.name}
              </a>
              <span aria-hidden="true">・</span>
              <span>{post.author.name}</span>
              <span aria-hidden="true">・</span>
              <span>{relativeTime(post.createdAt)}</span>
              {post.moderation === "pending" && <PendingBadge />}
            </p>
            <h2 class="mt-2 text-xl font-bold">{post.title}</h2>
            <Paragraphs text={post.body} />
            <div class="mt-2 -ml-3 flex items-center gap-3">
              <Vote count={compactCount(post.score)} value={toVoteValue(post.myVote)} onVote={(dir) => votePost(dir === "up" ? 1 : -1)} />
              <span class="inline-flex items-center gap-1.5 text-sm text-ink-muted tabular-nums">コメント {post.commentCount.toLocaleString("ja-JP")}件</span>
              {post.author.isMe && (
                <Button variant="text" size="sm" onClick={() => setConfirm({ kind: "post" })}>
                  削除
                </Button>
              )}
            </div>
          </article>
        ) : state.status === "loading" ? (
          <div aria-busy="true">
            <Skeleton count={1} />
          </div>
        ) : (
          <div>
            <StateMessage tone="error" actionLabel="再読み込み" onAction={reload}>
              投稿を読み込めませんでした。再読み込みしてください。
            </StateMessage>
          </div>
        )}
      </section>

      {summary.status !== "hidden" && (
        <section data-ui="SCR-3/summary" aria-label="AI の要約" class="mt-6 border-y border-line-soft py-4">
          <h3 class="flex items-center gap-2 text-sm font-bold text-ink">
            <AiBadge />
            AI の要約
          </h3>
          {summary.status === "ok" ? (
            <p class="mt-2 max-w-measure text-base text-ink">{summary.text}</p>
          ) : (
            <div class="mt-2" aria-busy="true">
              <Skeleton shape="comment" count={1} />
            </div>
          )}
        </section>
      )}

      {ok && (
        <CommentForm
          variant="composer"
          inputId={COMPOSER_INPUT}
          placeholder="コメントを書く（@ai で AI に聞けます）"
          initial={
            fixture === "moderation-rejected"
              ? { text: FIXTURE_TEXT, rejected: "S10" }
              : fixture === "comment-too-long"
                ? { text: "（とても長いコメント）", count: 2013 }
                : undefined
          }
          onSubmit={(body) => submitComment(body, null)}
        />
      )}

      {ok && newIds.length > 0 && (
        <div data-ui="SCR-3/new-jump" class="mt-6 flex items-center justify-between gap-3 rounded-md bg-heat-subtle px-4 py-2">
          <NewBadge count={String(newIds.length)} />
          <Button variant="text" size="sm" onClick={jumpToNext}>
            次の新着へ ↓
          </Button>
        </div>
      )}

      <section data-ui="SCR-3/comments" aria-label="コメント" class="mt-4">
        {state.status === "loading" ? (
          <div aria-busy="true">
            <Skeleton shape="comment" count={4} />
          </div>
        ) : ok && ok.comments.length === 0 ? (
          <div>
            <StateMessage>まだコメントはありません。最初のコメントを書きましょう。</StateMessage>
          </div>
        ) : ok ? (
          <ol class="flex flex-col gap-3">{ok.comments.map(renderComment)}</ol>
        ) : null}
      </section>
    </PageLayout>
  );
};
