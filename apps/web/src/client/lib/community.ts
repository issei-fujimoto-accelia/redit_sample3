// コミュニティ（SCR-2/about）。取得と、参加と退会の楽観的な更新（UI-18、UI-46）
import type { InferResponseType } from "hono/client";
import { useEffect, useRef, useState } from "hono/jsx/dom";
import { api } from "./api";
import { invalidateMyCommunities } from "./myCommunities";
import { optimistic } from "./optimistic";
import { invalidatePostLists } from "./postList";

export type Community = Extract<InferResponseType<(typeof api.api.communities)[":id"]["$get"]>, { id: unknown }>;
export type CommunityState = { status: "loading" } | { status: "error" } | { status: "not-found" } | { status: "ok"; community: Community };

export const JOIN_FAILED = "参加できませんでした。もう一度お試しください。";
export const LEAVE_FAILED = "退会できませんでした。もう一度お試しください。";

/** 前回の値。戻ったときに先に描く */
const cache = new Map<string, Community>();

type Res = { ok: boolean; status: number; json(): Promise<unknown> };

/**
 * fixture：固定データの表示を作る。fixtureKey：固定データの状態（変わったら作り直す）。
 * toggleFails：固定データで参加と退会を失敗させる
 */
export const useCommunity = (id: string, fixture: (() => CommunityState) | null, fixtureKey: string | null, toggleFails = false) => {
  const initial = (): CommunityState => {
    if (fixture) return fixture();
    const c = cache.get(id);
    return c ? { status: "ok", community: c } : { status: "loading" };
  };
  const [state, setState] = useState<CommunityState>(initial);
  const [nonce, setNonce] = useState(0);
  const toggling = useRef(false);

  useEffect(() => {
    setState(initial());
    if (fixture) return;
    let alive = true;
    api.api.communities[":id"]
      .$get({ param: { id } })
      .then(async (res) => {
        if (res.status === 404) {
          cache.delete(id);
          if (alive) setState({ status: "not-found" });
          return;
        }
        if (!res.ok) throw new Error(String(res.status));
        const c = (await res.json()) as Community;
        cache.set(id, c);
        if (alive) setState({ status: "ok", community: c });
      })
      .catch(() => {
        if (alive && !cache.has(id)) setState({ status: "error" });
      });
    return () => {
      alive = false;
    };
  }, [id, nonce, fixtureKey]);

  const set = (c: Community) => {
    // 固定データは前回の値に入れない（同じ id を API で開いたときに出さない）
    if (!fixture) cache.set(c.id, c);
    setState((s) => (s.status === "ok" && s.community.id === c.id ? { status: "ok", community: c } : s));
  };

  /** 参加と退会。結果を待たずに表示と参加者数を変え、失敗したら戻す。送信中は受け付けない */
  const toggle = () => {
    if (state.status !== "ok" || toggling.current) return;
    toggling.current = true;
    const before = state.community;
    const joining = !before.joined;
    const after = { ...before, joined: joining, memberCount: before.memberCount + (joining ? 1 : -1) };
    const member = api.api.communities[":id"].membership;
    void optimistic<Res>({
      apply: () => set(after),
      rollback: () => set(before),
      request: () =>
        fixture
          ? toggleFails
            ? Promise.reject(new Error("fixture"))
            : Promise.resolve(new Response(JSON.stringify(after)))
          : joining
            ? member.$put({ param: { id: before.id } })
            : member.$delete({ param: { id: before.id } }),
      failMessage: joining ? JOIN_FAILED : LEAVE_FAILED,
      onSuccess: async (res) => {
        set((await res.json()) as Community);
        if (fixture) return;
        // サイドバーの参加中と、ホームの一覧が変わる
        invalidateMyCommunities();
        invalidatePostLists("home:");
      },
    }).finally(() => {
      toggling.current = false;
    });
  };

  return { state, reload: () => setNonce((n) => n + 1), toggle };
};
