// 参加中のコミュニティと未読数（サイドバー、FR-R-5）。固定データのときは API を呼ばない
import { useEffect, useState } from "hono/jsx/dom";
import type { SidebarCommunity } from "../components/Sidebar";
import { api } from "./api";
import { fixtureState } from "./fixture";

/** 固定データ（モックの CMP-9 と同じ） */
export const FIXTURE_COMMUNITIES: SidebarCommunity[] = [
  { name: "ねこ部", unreadCount: 3 },
  { name: "自炊のコツ", unreadCount: 12 },
  { name: "週末キャンプ", unreadCount: 1 },
];

let cache: SidebarCommunity[] | null = null;

/** 同時に呼ばれても取得は1回にする（サイドバーとホームの空の判定が同じ一覧を使う） */
let inflight: Promise<SidebarCommunity[]> | null = null;
/** 取得中に invalidate されたら、古い取得の結果を cache に入れない */
let generation = 0;
const load = () => {
  const gen = generation;
  return (inflight ??= api.api.me.communities
    .$get()
    .then(async (res) => {
      if (!res.ok) throw new Error(String(res.status));
      const { items } = await res.json();
      const list = items.map((c) => ({ name: c.name, unreadCount: c.unreadCount }));
      if (gen === generation) cache = list;
      return list;
    })
    .finally(() => {
      inflight = null;
    }));
};

/** 参加や退会、既読で数が変わったときに呼ぶ */
export const invalidateMyCommunities = () => {
  cache = null;
  inflight = null;
  generation++;
};

/**
 * list：読み込み中と失敗のときは null（サイドバーは一覧を出さない。「参加中はありません」と誤って出さない）。
 * failed：取得に失敗した（ホームは空の判定ができないので error にする）
 */
/** fixtureVariant：固定データの出し分け。empty は参加中なし、read は未読数をすべて0（caught-up） */
export type SidebarFixture = "empty" | "read";

const fixtureList = (v?: SidebarFixture) =>
  v === "empty" ? [] : v === "read" ? FIXTURE_COMMUNITIES.map((c) => ({ ...c, unreadCount: 0 })) : FIXTURE_COMMUNITIES;

export const useMyCommunities = (fixtureVariant?: SidebarFixture) => {
  const fixture = fixtureState();
  const [list, setList] = useState<SidebarCommunity[] | null>(fixture ? fixtureList(fixtureVariant) : cache);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (fixture) return;
    let alive = true;
    load()
      .then((items) => {
        if (alive) setList(items);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [fixture]);
  return { list, failed };
};
