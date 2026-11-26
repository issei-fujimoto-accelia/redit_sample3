// 投稿の一覧（SCR-1、SCR-2）。取得、続きの取得、前回の一覧の再利用、投票の楽観的な更新
import type { InferResponseType } from "hono/client";
import { useEffect, useRef, useState } from "hono/jsx/dom";
import { api } from "./api";
import { optimistic } from "./optimistic";
import { isRestoringScroll } from "./router";
import { applyVote, VOTE_FAILED } from "./vote";

type ListResponse = Extract<InferResponseType<typeof api.api.home.posts.$get>, { items: unknown }>;
export type Post = ListResponse["items"][number];

/** more：続きの取得の状態（loading-more、more-error） */
export type Loaded = { items: Post[]; hasNext: boolean; page: number; more: "idle" | "loading" | "error" };
/** key：どの一覧の状態か（並びを切り替えた後に、前の一覧の応答を入れないため） */
export type ListState = { status: "loading" } | { status: "error" } | ({ status: "ok"; key?: string } & Loaded);

/**
 * 前回の一覧。戻ったときに先に描いてスクロールの位置を戻し（UI-16）、裏で取り直して既読を反映する（AC-17）
 */
const cache = new Map<string, Omit<Loaded, "more">>();

const patchCache = (id: string, fields: Partial<Post>) => {
  for (const [k, v] of cache) cache.set(k, { ...v, items: v.items.map((p) => (p.id === id ? { ...p, ...fields } : p)) });
};

/** 参加と退会の後に呼ぶ。ホームの一覧は次に開いたときに取り直す（前回の一覧を出さない） */
export const invalidatePostLists = (prefix: string) => {
  for (const k of [...cache.keys()]) if (k.startsWith(prefix)) cache.delete(k);
};

/** 投稿の詳細（SCR-3）で変えた値を、前回の一覧に反映する（投票など） */
export const patchPost = (id: string, fields: Partial<Post>) => patchCache(id, fields);

/** 投稿を削除した後に呼ぶ。前回の一覧から取り除く（FR-P-5） */
export const removePostFromLists = (id: string) => {
  for (const [k, v] of cache) cache.set(k, { ...v, items: v.items.filter((p) => p.id !== id) });
};

/** 投稿を開いたとき（SCR-3 が投稿を読めたとき）に呼ぶ。戻った最初の描画から新着の印を消す（AC-17） */
export const markPostRead = (id: string) => patchCache(id, { unread: false, newCommentCount: 0 });

/** 送信中の投票。同じ投稿への連打は、応答の取り違えと戻しの競合を避けるため受け付けない */
const voting = new Set<string>();

type Res = { ok: boolean; status: number; json(): Promise<unknown> };
type Fetcher = (page: number) => Promise<Res>;

const fetchPage = async (fetcher: Fetcher, page: number) => {
  const res = await fetcher(page);
  if (!res.ok) throw new Error("load failed");
  return (await res.json()) as ListResponse;
};

/** 送信中の投票は、取り直した一覧より楽観の値を優先する */
const keepVoting = (fresh: Post, old: Post | undefined) =>
  voting.has(fresh.id) && old ? { ...fresh, score: old.score, myVote: old.myVote } : fresh;

/**
 * 取り直した先頭のページを前回の一覧に反映する。
 * 戻る操作で入り、続きまで読んでいたときだけ、並びと件数を保ち（スクロールの位置を保つ）、同じ投稿の値だけ直す。
 * それ以外は置き換える（新着を先頭に出し、削除された投稿を外す）
 */
const revalidate = (old: Omit<Loaded, "more"> | undefined, fresh: ListResponse, keepOrder: boolean): Omit<Loaded, "more"> => {
  const before = new Map((old?.items ?? []).map((p) => [p.id, p]));
  if (!old || old.page === 1 || !keepOrder) return { items: fresh.items.map((p) => keepVoting(p, before.get(p.id))), hasNext: fresh.hasNext, page: 1 };
  const latest = new Map(fresh.items.map((p) => [p.id, p]));
  return { ...old, items: old.items.map((p) => (latest.has(p.id) ? keepVoting(latest.get(p.id) as Post, p) : p)) };
};

/**
 * key：一覧の種類と並び（固定データの状態も含める）。fixture：固定データの表示を作る（API を呼ばない）。
 * voteFails：固定データで投票を失敗させる（vote-failed の状態）
 */
export const usePostList = (key: string, fetcher: Fetcher, fixture: (() => ListState) | null, voteFails = false) => {
  // 戻る操作で入ったかは、最初の描画で読む（スクロールの位置を戻すと消えるため）
  const [keepOrder] = useState(isRestoringScroll);
  const initial = (): ListState => {
    if (fixture) return fixture();
    const cached = cache.get(key);
    return cached ? { status: "ok", key, ...cached, more: "idle" } : { status: "loading" };
  };
  const [state, setState] = useState<ListState>(initial);
  const [nonce, setNonce] = useState(0);
  /** 続きを取得中か。描画を待たずに判定し、同じページを2回取らない */
  const fetchingMore = useRef(false);

  useEffect(() => {
    setState(initial());
    fetchingMore.current = false;
    if (fixture) return;
    let alive = true;
    fetchPage(fetcher, 1)
      .then((fresh) => {
        const next = revalidate(cache.get(key), fresh, keepOrder && nonce === 0);
        cache.set(key, next);
        // 続きの取得の状態（取得中、失敗）は引き継ぐ。失敗の後に自動で取り直さない
        if (alive) setState((s) => ({ status: "ok", key, ...next, more: s.status === "ok" && s.key === key ? s.more : "idle" }));
      })
      .catch(() => {
        // 前回の一覧があれば、それを出したままにする
        if (alive && !cache.has(key)) setState({ status: "error" });
      });
    return () => {
      alive = false;
    };
  }, [key, nonce]);

  /** 続きの20件を末尾に足す。失敗したら止め、呼び直しを待つ（more-error） */
  const loadMore = () => {
    if (fixture || fetchingMore.current || state.status !== "ok" || !state.hasNext) return;
    const { page } = state;
    fetchingMore.current = true;
    const same = (s: ListState): s is Extract<ListState, { status: "ok" }> => s.status === "ok" && s.key === key && s.page === page;
    setState((s) => (same(s) ? { ...s, more: "loading" } : s));
    fetchPage(fetcher, page + 1)
      .then((res) => {
        const cur = cache.get(key);
        // 取得の間に別の取得で一覧が変わっていたら捨てる
        if (!cur || cur.page !== page) return setState((s) => (same(s) ? { ...s, more: "idle" } : s));
        const seen = new Set(cur.items.map((p) => p.id));
        const next = { items: [...cur.items, ...res.items.filter((p) => !seen.has(p.id))], hasNext: res.hasNext, page: page + 1 };
        cache.set(key, next);
        setState((s) => (same(s) ? { status: "ok", key, ...next, more: "idle" } : s));
      })
      .catch(() => setState((s) => (same(s) ? { ...s, more: "error" } : s)))
      .finally(() => {
        fetchingMore.current = false;
      });
  };

  const update = (id: string, fields: Partial<Post>) => {
    patchCache(id, fields);
    setState((s) => (s.status === "ok" ? { ...s, items: s.items.map((p) => (p.id === id ? { ...p, ...fields } : p)) } : s));
  };

  const vote = (post: Post, value: 1 | -1) => {
    if (voting.has(post.id)) return;
    voting.add(post.id);
    const next = applyVote(post, value);
    void optimistic<Res>({
      apply: () => update(post.id, next),
      rollback: () => update(post.id, { score: post.score, myVote: post.myVote }),
      request: () =>
        fixture
          ? voteFails
            ? Promise.reject(new Error("fixture"))
            : Promise.resolve(new Response(JSON.stringify(next)))
          : api.api.votes.$post({ json: { targetType: "post", targetId: post.id, value } }),
      failMessage: VOTE_FAILED,
      onSuccess: async (res) => {
        const body = (await res.json()) as { score: number; myVote: 1 | -1 | 0 };
        update(post.id, body);
      },
    }).finally(() => voting.delete(post.id));
  };

  return { state, reload: () => setNonce((n) => n + 1), loadMore, vote };
};

/** 一覧の末尾が見えたら呼ぶ（続きの自動の取得）。要素は ref で渡す。onEnd は最新のものを呼ぶ（張り直さない） */
export const useEndOfList = (onEnd: () => void, enabled: boolean) => {
  const [el, setEl] = useState<Element | null>(null);
  const latest = useRef(onEnd);
  latest.current = onEnd;
  useEffect(() => {
    if (!el || !enabled) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && latest.current(), { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [el, enabled]);
  return setEl;
};
