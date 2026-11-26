// 投稿の詳細（SCR-3）の取得と要約（FR-P-3、FR-S-1、FR-S-2）
import { useEffect, useRef, useState } from "hono/jsx/dom";
import { api } from "./api";
import type { CommentNode, PostDetail } from "./commentTree";
import { invalidateMyCommunities } from "./myCommunities";
import { markPostRead } from "./postList";

export type DetailState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "not-found" }
  | { status: "ok"; post: PostDetail; comments: CommentNode[] };

/** fixture：固定データの表示を作る。fixtureKey が変わったら作り直す */
export const usePostDetail = (id: string, fixture: (() => DetailState) | null, fixtureKey: string | null) => {
  const [state, setState] = useState<DetailState>(() => (fixture ? fixture() : { status: "loading" }));
  const [nonce, setNonce] = useState(0);
  /** 取り直しの間も今の表示を残す（操作の失敗を直すとき） */
  const silent = useRef(false);
  useEffect(() => {
    if (fixture) {
      setState(fixture());
      return;
    }
    if (!silent.current) setState({ status: "loading" });
    silent.current = false;
    let alive = true;
    api.api.posts[":id"]
      .$get({ param: { id } })
      .then(async (res) => {
        if (res.status === 404) {
          if (alive) setState({ status: "not-found" });
          return;
        }
        if (!res.ok) throw new Error(String(res.status));
        const { post, comments } = (await res.json()) as { post: PostDetail; comments: CommentNode[] };
        // api は応答の前に既読を記録する。一覧の新着の印と、サイドバーの未読数を直す（AC-17、FR-R-5）
        markPostRead(id);
        invalidateMyCommunities();
        if (alive) setState({ status: "ok", post, comments });
      })
      .catch(() => {
        if (alive) setState({ status: "error" });
      });
    return () => {
      alive = false;
    };
  }, [id, nonce, fixtureKey]);
  return {
    state,
    setState,
    reload: () => setNonce((n) => n + 1),
    /** 表示を残したまま取り直す（サーバーの状態に合わせ直す） */
    refresh: () => {
      silent.current = true;
      setNonce((n) => n + 1);
    },
  };
};

export type SummaryState = { status: "hidden" } | { status: "loading" } | { status: "ok"; text: string };

/**
 * 要約。最初に受け取ったコメント数が5件以上のときだけ取得し、届くまで仮表示する（UI-41）。
 * 取得するかは一度だけ決め、後のコメント数の変化では出し入れしない（コメントの位置をずらさない）。
 * 失敗や null は欄を出さない（UI-42）
 */
export const useSummary = (id: string, commentCount: number | null, fixture: SummaryState | null) => {
  const wanted = useRef<boolean | null>(null);
  if (wanted.current === null && commentCount !== null) wanted.current = commentCount >= 5;
  const [fetched, setFetched] = useState<SummaryState | null>(null);
  useEffect(() => {
    if (fixture || !wanted.current) return;
    let alive = true;
    api.api.posts[":id"].summary
      .$get({ param: { id } })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const { summary } = (await res.json()) as { summary: string | null };
        if (alive) setFetched(summary ? { status: "ok", text: summary } : { status: "hidden" });
      })
      .catch(() => {
        if (alive) setFetched({ status: "hidden" });
      });
    return () => {
      alive = false;
    };
  }, [id, wanted.current]);
  if (fixture) return fixture;
  // 取得すると決めた最初の描画から仮表示を出す（後から差し込まない）
  if (wanted.current) return fetched ?? { status: "loading" };
  return { status: "hidden" } as SummaryState;
};
