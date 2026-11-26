// 参加中のコミュニティと未読数（サイドバー、FR-R-5）。固定データのときは API を呼ばない
import { useEffect, useState } from "hono/jsx/dom";
import type { SidebarCommunity } from "../components/Sidebar";
import { api } from "./api";
import { fixtureState } from "./fixture";

/** 固定データ（モックの CMP-9 と同じ） */
export const FIXTURE_COMMUNITIES: SidebarCommunity[] = [
  { name: "ねこ部", unreadCount: 3 },
  { name: "自炊のコツ", unreadCount: 12 },
  { name: "週末キャンプ", unreadCount: 0 },
];

let cache: SidebarCommunity[] | null = null;

/** 参加や退会、既読で数が変わったときに呼ぶ */
export const invalidateMyCommunities = () => {
  cache = null;
};

/** 読み込み中と失敗のときは null（サイドバーは一覧を出さない。「参加中はありません」と誤って出さない） */
export const useMyCommunities = (emptyFixture = false) => {
  const fixture = fixtureState();
  const [list, setList] = useState<SidebarCommunity[] | null>(fixture ? (emptyFixture ? [] : FIXTURE_COMMUNITIES) : cache);
  useEffect(() => {
    if (fixture) return;
    let alive = true;
    api.api.me.communities
      .$get()
      .then(async (res) => {
        if (!res.ok) return;
        const { items } = await res.json();
        cache = items.map((c) => ({ name: c.name, unreadCount: c.unreadCount }));
        if (alive) setList(cache);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [fixture]);
  return list;
};
