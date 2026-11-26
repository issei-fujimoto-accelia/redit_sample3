// SCR-3 投稿の詳細（FR-P-3、FR-P-4、FR-P-5、FR-K-1、FR-K-2、FR-K-4、FR-K-5、FR-K-6、FR-R-3、FR-R-6、FR-V-1、FR-S-1、FR-A-9、FR-M-5、FR-M-8）
import { charCount, LIMITS } from "@board/shared";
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
import { TextField } from "../components/TextField";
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
import { moderationLabel, rejectedCategory } from "../lib/moderation";
import { invalidateMyCommunities } from "../lib/myCommunities";
import { optimistic } from "../lib/optimistic";
import { type DetailState, type SummaryState, usePostDetail, useSummary } from "../lib/postDetail";
import { patchPost, removePostFromLists } from "../lib/postList";
import { goBack } from "../lib/router";
import { showToast } from "../lib/toast";
import { applyVote, toVoteValue, VOTE_FAILED } from "../lib/vote";
import { paths } from "../routes";
import { FIXTURE_SUMMARY, fixturePost, fullComments, longComments, noNewComments, ownComments } from "./fixtures/postDetail";
import { NotFound } from "./placeholders";

const DELETE_FAILED = "削除できませんでした。もう一度お試しください。";
const MAX = LIMITS.commentBody.max;
const COMPOSER_INPUT = "composer-input";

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
type Send = "idle" | "sending" | "failed";

export const PostDetail = ({ communityId, id }: { communityId: string; id: string }) => {
  const fixture = fixtureState();
  const { state, setState, reload, refresh } = usePostDetail(id, fixture ? () => fixtureDetail(fixture) : null, fixture);
  const ok = state.status === "ok" ? state : null;
  const summary = useSummary(id, ok ? ok.post.commentCount : null, fixture ? fixtureSummary(fixture) : null);

  // コメント入力（SCR-3/composer）
  const startReplying = fixture === "replying" || fixture === "sending" || fixture === "send-failed";
  const [text, setText] = useState(
    fixture === "sending" || fixture === "send-failed" || fixture === "moderation-rejected"
      ? "冷凍の日付はマスキングテープに書いています"
      : fixture === "comment-too-long"
        ? "（とても長いコメント）"
        : "",
  );
  const [replyTo, setReplyTo] = useState<{ id: string; name: string; ai: boolean } | null>(
    startReplying ? { id: "fc-taro", name: "taro", ai: false } : null,
  );
  const [send, setSend] = useState<Send>(fixture === "sending" ? "sending" : fixture === "send-failed" ? "failed" : "idle");
  const [aiRequested, setAiRequested] = useState(fixture === "ai-requested");
  // 拒否の理由。undefined は拒否されていない、null は分類なし
  const [rejected, setRejected] = useState<string | null | undefined>(fixture === "moderation-rejected" ? "S10" : undefined);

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

  // 返信（FR-K-2、FR-K-6）
  const startReply = (c: CommentNode) => {
    setReplyTo({ id: c.id, name: c.author?.name ?? "", ai: c.isAi });
    requestAnimationFrame(() => document.getElementById(COMPOSER_INPUT)?.focus());
  };

  // 送信（FR-K-1）。結果を待たずに追加し、失敗したら取り除いて入力を保つ
  const count = fixture === "comment-too-long" ? 2013 : charCount(text);
  const tooLong = count > MAX;
  const canSend = count >= LIMITS.commentBody.min && !tooLong && send !== "sending";
  const submit = async () => {
    if (!ok || !canSend) return;
    const body = text.trim();
    const parent = replyTo ? findComment(ok.comments, replyTo.id) : null;
    if (replyTo && !parent) {
      // 返信先が消えた（削除された）
      setReplyTo(null);
      return;
    }
    const temp = sendingNode(body, parent?.id ?? null, (parent?.depth ?? 0) + 1);
    setComments((t) => insertComment(t, temp.parentId, temp));
    // 畳んだ返信の中へ送ったときも、追加したコメントが見えるように開く
    if (parent) setExpanded((s) => new Set([...s, ...ancestorsOf(ok.comments, parent.id), parent.id]));
    setSend("sending");
    setRejected(undefined);
    try {
      const res = fixture
        ? await fake(false, { comment: { ...temp, id: `sent-${temp.id}` }, aiRequested: body.includes("@ai") })
        : await api.api.posts[":id"].comments.$post({ param: { id }, json: { body, parentId: temp.parentId } });
      if (res.status === 422) {
        // モデレーションで拒否された（同期方式）。追加したコメントを取り除き、入力を保つ（UI-43）
        setComments((t) => removeComment(t, temp.id));
        setRejected(rejectedCategory(await res.json()));
        setSend("idle");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const { comment, aiRequested: requested } = (await res.json()) as { comment: CommentNode; aiRequested: boolean };
      setComments((t) => updateComment(t, temp.id, { ...comment, replies: [] }));
      setPost((p) => ({ commentCount: p.commentCount + 1 }));
      // 送信中に書き足していたら、その内容は残す
      setText((t) => (t.trim() === body ? "" : t));
      setReplyTo(null);
      setSend("idle");
      if (requested) setAiRequested(true);
      setGlowId(comment.id);
      setTimeout(() => setGlowId((g) => (g === comment.id ? null : g)), 1200);
    } catch {
      setComments((t) => removeComment(t, temp.id));
      setSend("failed");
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
    if (replyTo?.id === commentId) setReplyTo(null);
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
      >
        {!folded && c.replies.length > 0 ? c.replies.map(renderComment) : undefined}
      </Comment>
    );
  };

  const post = ok?.post;
  const label = rejected === undefined ? null : moderationLabel(rejected);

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
        <section
          data-ui="SCR-3/composer"
          class="fixed inset-x-0 bottom-0 z-(--z-sticky) border-t border-line-soft bg-surface-raised px-4 pt-2 pb-4 shadow-raised lg:static lg:mt-6 lg:rounded-md lg:border lg:shadow-none"
        >
          <div class="mx-auto flex max-w-feed flex-col gap-2">
            {send === "failed" && (
              <p role="alert" class="flex items-center gap-2 text-sm text-danger">
                送信できませんでした。書いた内容は残っています。
              </p>
            )}
            {aiRequested && (
              <p role="status" class="flex items-center gap-2 text-sm text-ink-muted">
                <AiBadge />
                AI が返信を作成中です。少し後に開き直すと表示されます。
              </p>
            )}
            {rejected !== undefined && (
              <div>
                <StateMessage tone="error">
                  {label ? `この内容は送信できませんでした（${label}）。書き直してもう一度送信できます。` : "この内容は送信できませんでした。書き直してもう一度送信できます。"}
                </StateMessage>
              </div>
            )}
            {replyTo && (
              <div class="flex items-center justify-between gap-2 text-sm text-ink-muted">
                {replyTo.ai ? (
                  <span>
                    <span class="font-bold text-ink">AI</span> に返信
                  </span>
                ) : (
                  <span>
                    <span class="font-bold text-ink">{replyTo.name}</span> さんに返信
                  </span>
                )}
                <button type="button" aria-label="返信をやめる" class="grid min-h-11 min-w-11 place-items-center rounded-full hover:bg-surface-subtle" onClick={() => setReplyTo(null)}>
                  ✕
                </button>
              </div>
            )}
            <div class="flex items-start gap-2">
              <div class="min-w-0 flex-1">
                <TextField
                  id={COMPOSER_INPUT}
                  label="コメント"
                  hideLabel
                  placeholder="コメントを書く（@ai で AI に聞けます）"
                  value={text}
                  max={MAX}
                  count={count}
                  error={tooLong ? `コメントは${MAX.toLocaleString("ja-JP")}字以内にしてください（あと${count - MAX}字減らす）` : undefined}
                  onInput={(v) => {
                    setText(v);
                    if (send === "failed") setSend("idle");
                  }}
                />
              </div>
              <div class="shrink-0">
                <Button disabled={!canSend} busy={send === "sending"} onClick={() => void submit()}>
                  {send === "failed" ? "再試行" : "送信"}
                </Button>
              </div>
            </div>
          </div>
        </section>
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
