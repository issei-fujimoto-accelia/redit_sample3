// 画面の切り替え（ルーターを使わない。ADR-2）。同じオリジンのリンクを横取りし、履歴を積んで描き直す
// 一覧から詳細へ行って戻ったとき、スクロールの位置を戻す（UI-16）
import { startViewTransition, useEffect, useSyncExternalStore } from "hono/jsx/dom";

type Listener = () => void;
const listeners = new Set<Listener>();
const notify = () => {
  for (const l of listeners) l();
};

const subscribe = (l: Listener) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const snapshot = () => location.pathname + location.search;

/** 今のパスとクエリ。変わると描き直す */
export const useLocation = () => useSyncExternalStore(subscribe, snapshot);

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * 画面の遷移の動き（UI-31）。長さは --duration-page（app.css）。reduced-motion では動かさない（UI-33）。
 * 投稿の作成（/submit）へは下から出し、離れるときは下へ戻す
 */
const withTransition = (update: () => void, from: string, to: string) => {
  if (reducedMotion() || !("startViewTransition" in document)) return update();
  const direction = to === "/submit" ? "up" : from === "/submit" ? "down" : "";
  if (direction) document.documentElement.dataset.vt = direction;
  else delete document.documentElement.dataset.vt;
  startViewTransition(update);
};

/** 戻ったときに戻すスクロールの位置。画面がデータを描いた後に useScrollRestore で戻す（UI-16） */
let pendingScrollY: number | null = null;

/** 戻る操作で画面に入ったか。描画の最初に読む（一覧は並びを保つかの判断に使う） */
export const isRestoringScroll = () => pendingScrollY !== null;

/** 画面の中身を描けたら（ready）、戻る前のスクロールの位置へ戻す */
export const useScrollRestore = (ready: boolean) => {
  useEffect(() => {
    if (!ready || pendingScrollY === null) return;
    const y = pendingScrollY;
    pendingScrollY = null;
    requestAnimationFrame(() => window.scrollTo(0, y));
  }, [ready]);
};

/** SPA の中で何回進んだか（履歴の state に持つ）。0 なら、戻る先は SPA の外 */
const depth = () => (history.state as { depth?: number } | null)?.depth ?? 0;

/** SPA の中に戻れる前の画面があるか */
export const canGoBack = () => depth() > 0;

/**
 * 前の画面へ戻る（UI-16：一覧のスクロールの位置を戻す）。
 * SPA の中に前の画面がなければ fallback へ置き換えて移る
 */
export const goBack = (fallback: string) => {
  if (canGoBack()) history.back();
  else navigate(fallback, { replace: true });
};

export const navigate = (href: string, { replace = false } = {}) => {
  const from = location.pathname;
  const d = depth();
  // 離れる画面のスクロールの位置を、その履歴に残す
  history.replaceState({ ...(history.state ?? {}), scrollY: window.scrollY }, "");
  if (replace) history.replaceState({ scrollY: 0, depth: d }, "", href);
  else history.pushState({ scrollY: 0, depth: d + 1 }, "", href);
  pendingScrollY = null;
  withTransition(
    () => {
      notify();
      window.scrollTo(0, 0);
    },
    from,
    location.pathname,
  );
};

let started = false;
/** リンクの横取りと、戻る・進むへの対応を始める（1回だけ） */
export const startRouter = () => {
  if (started) return;
  started = true;
  history.scrollRestoration = "manual";
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest("a");
    if (!a || !a.getAttribute("href") || a.target || a.hasAttribute("download")) return;
    const url = new URL(a.href);
    if (url.origin !== location.origin || url.pathname.startsWith("/api/") || url.pathname.endsWith(".html")) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return; // ページ内の移動
    e.preventDefault();
    // ヘッダーの戻る（data-back）は、SPA の中に前の画面があれば履歴を戻る
    if (a.hasAttribute("data-back") && canGoBack()) return history.back();
    navigate(url.pathname + url.search + url.hash);
  });
  let current = location.pathname;
  window.addEventListener("popstate", () => {
    // 位置は、戻った画面が中身を描いた後に戻す（useScrollRestore）
    pendingScrollY = (history.state as { scrollY?: number } | null)?.scrollY ?? 0;
    const from = current;
    withTransition(notify, from, location.pathname);
  });
  subscribe(() => {
    current = location.pathname;
  });
};

export type Route =
  | { screen: "SCR-1" }
  | { screen: "SCR-2"; communityId: string }
  | { screen: "SCR-3"; communityId: string; id: string }
  | { screen: "SCR-4" }
  | { screen: "SCR-5" }
  | { screen: "SCR-6" }
  | { screen: "not-found" };

/** パスから画面を決める（screens/SCR-N.md の「実装ルート」） */
export const matchRoute = (pathname: string): Route => {
  let parts: string[];
  try {
    parts = pathname.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    return { screen: "not-found" }; // 不正な % を含むパス
  }
  if (parts.length === 0) return { screen: "SCR-1" };
  if (parts[0] === "c" && parts.length === 2) return { screen: "SCR-2", communityId: parts[1] };
  if (parts[0] === "c" && parts.length === 4 && parts[2] === "p") return { screen: "SCR-3", communityId: parts[1], id: parts[3] };
  if (parts[0] === "submit" && parts.length === 1) return { screen: "SCR-4" };
  if (parts[0] === "communities" && parts.length === 1) return { screen: "SCR-5" };
  if (parts[0] === "communities" && parts[1] === "new" && parts.length === 2) return { screen: "SCR-6" };
  return { screen: "not-found" };
};
