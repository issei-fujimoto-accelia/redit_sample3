// 画面の枠（モックの screens/SCR-N.html と同じ構成）
// FeedLayout：ヘッダー、サイドバー（デスクトップ）、本文、下部タブ（モバイル）。SCR-1、SCR-2、SCR-5
// PageLayout：ヘッダーと本文。SCR-3、SCR-4、SCR-6
import type { Child } from "hono/jsx";
import { useEffect } from "hono/jsx/dom";
import { Sidebar } from "./components/Sidebar";
import { type TabKey, TabBar } from "./components/TabBar";
import { type SidebarFixture, useMyCommunities } from "./lib/myCommunities";
import { useScrollRestore } from "./lib/router";

/** 画面の ID を body に付ける（モックと同じく body が SCR-N） */
export const useScreen = (id: string) => {
  useEffect(() => {
    document.body.dataset.ui = id;
  }, [id]);
};

export const FeedLayout = (p: {
  screen: string;
  header: Child;
  sidebarCurrent: string;
  tab: TabKey;
  /** サイドバーの固定データの出し分け（empty：参加中なし、read：未読0） */
  sidebarFixture?: SidebarFixture;
  mainClass: string;
  /** 中身を描けたか。戻ったときのスクロールの位置はこの後に戻す（UI-16） */
  ready?: boolean;
  children: Child;
  after?: Child;
}) => {
  useScreen(p.screen);
  useScrollRestore(p.ready ?? true);
  const { list: communities } = useMyCommunities(p.sidebarFixture);
  return (
    <>
      <div data-ui={`${p.screen}/header`} class="sticky top-0 z-(--z-sticky)">
        {p.header}
      </div>
      <div class="mx-auto flex max-w-page gap-8 px-4 lg:px-6">
        <div data-ui={`${p.screen}/sidebar`} class="sticky top-14 hidden self-start lg:block">
          <Sidebar current={p.sidebarCurrent} communities={communities} />
        </div>
        <main class={p.mainClass}>{p.children}</main>
      </div>
      <div data-ui={`${p.screen}/tabbar`} class="lg:hidden">
        <TabBar current={p.tab} />
      </div>
      {p.after}
    </>
  );
};

export const PageLayout = (p: { screen: string; header: Child; mainClass: string; ready?: boolean; children: Child; after?: Child }) => {
  useScreen(p.screen);
  useScrollRestore(p.ready ?? true);
  return (
    <>
      <div data-ui={`${p.screen}/header`} class="sticky top-0 z-(--z-sticky)">
        {p.header}
      </div>
      <main class={p.mainClass}>{p.children}</main>
      {p.after}
    </>
  );
};
