// 投稿の一覧（SCR-1、SCR-2）。取得、前回の一覧の再利用、投票の楽観的な更新
import type { InferResponseType } from "hono/client";
import { useEffect, useState } from "hono/jsx/dom";
import { api } from "./api";
import { optimistic } from "./optimistic";
import { applyVote, VOTE_FAILED } from "./vote";

type ListResponse = Extract<InferResponseType<typeof api.api.home.posts.$get>, { items: unknown }>;
export type Post = ListResponse["items"][number];
export type ListState = { status: "loading" } | { status: "error" } | { status: "ok"; items: Post[] };

/**
 * 前回の一覧。戻ったときに先に描いてスクロールの位置を戻し（UI-16）、裏で取り直して既読を反映する（AC-17）
 */
const cache = new Map<string, Post[]>();

const patchCache = (id: string, fields: Partial<Post>) => {
  for (const [k, items] of cache) cache.set(k, items.map((p) => (p.id === id ? { ...p, ...fields } : p)));
};

/** 投稿を開いたとき（SCR-3 が投稿を読めたとき）に呼ぶ。戻った最初の描画から新着の印を消す（AC-17） */
export const markPostRead = (id: string) => patchCache(id, { unread: false, newCommentCount: 0 });

/** 送信中の投票。同じ投稿への連打は、応答の取り違えと戻しの競合を避けるため受け付けない */
const voting = new Set<string>();

type Res = { ok: boolean; status: number; json(): Promise<unknown> };
type Fetcher = () => Promise<Res>;

/**
 * key：一覧の種類と並び（固定データの状態も含める）。fixture：固定データの表示を作る（API を呼ばない）。
 * voteFails：固定データで投票を失敗させる（vote-failed の状態）
 */
export const usePostList = (key: string, fetcher: Fetcher, fixture: (() => ListState) | null, voteFails = false) => {
  const initial = (): ListState => {
    if (fixture) return fixture();
    const cached = cache.get(key);
    return cached ? { status: "ok", items: cached } : { status: "loading" };
  };
  const [state, setState] = useState<ListState>(initial);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    setState(initial());
    if (fixture) return;
    let alive = true;
    fetcher()
      .then(async (res) => {
        if (!res.ok) throw new Error("load failed");
        const { items: fetched } = (await res.json()) as ListResponse;
        // 送信中の投票は、取り直した一覧より楽観の値を優先する
        const before = new Map((cache.get(key) ?? []).map((p) => [p.id, p]));
        const items = fetched.map((p) => {
          const b = before.get(p.id);
          return voting.has(p.id) && b ? { ...p, score: b.score, myVote: b.myVote } : p;
        });
        cache.set(key, items);
        if (alive) setState({ status: "ok", items });
      })
      .catch(() => {
        // 前回の一覧があれば、それを出したままにする
        if (alive && !cache.has(key)) setState({ status: "error" });
      });
    return () => {
      alive = false;
    };
  }, [key, nonce]);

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

  return { state, reload: () => setNonce((n) => n + 1), vote };
};
