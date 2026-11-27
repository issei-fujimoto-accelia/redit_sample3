// 参加中のコミュニティと未読数（サイドバー、FR-R-5）。固定データのときは API を呼ばない
// 参加と退会（SCR-2、SCR-5）の後は invalidateMyCommunities で取り直し、使っている画面へ知らせる
import { useEffect, useState } from "hono/jsx/dom";
import type { SidebarCommunity } from "../components/Sidebar";
import { api } from "./api";
import { fixtureState } from "./fixture";

/** 固定データ（モックの CMP-9 と同じ） */
export const FIXTURE_COMMUNITIES: SidebarCommunity[] = [
  { id: "seed-cats", name: "ねこ部", unreadCount: 3 },
  { id: "seed-cooking", name: "自炊のコツ", unreadCount: 12 },
  { id: "seed-camp", name: "週末キャンプ", unreadCount: 1 },
];

let cache: SidebarCommunity[] | null = null;
let failed = false;
const listeners = new Set<() => void>();
const emit = () => {
  for (const l of listeners) l();
};

/** 同時に呼ばれても取得は1回にする（サイドバーとホームの空の判定が同じ一覧を使う） */
let inflight: Promise<void> | null = null;
/** 取得中に invalidate されたら、古い取得の結果を cache に入れない */
let generation = 0;
const load = () => {
  const gen = generation;
  failed = false;
  inflight ??= api.api.me.communities
    .$get()
    .then(async (res) => {
      if (!res.ok) throw new Error(String(res.status));
      const { items } = await res.json();
      if (gen !== generation) return;
      cache = items.map((c) => ({ id: c.id, name: c.name, unreadCount: c.unreadCount }));
      failed = false;
    })
    .catch(() => {
      if (gen === generation) failed = true;
    })
    .finally(() => {
      if (gen === generation) inflight = null;
      emit();
    });
  return inflight;
};

/** 参加や退会、既読で数が変わったときに呼ぶ。今の一覧を出したまま取り直す */
export const invalidateMyCommunities = () => {
  generation++;
  inflight = null;
  if (listeners.size > 0) void load();
  else cache = null;
};

/**
 * 参加と退会の直後に、サイドバーの参加中をすぐ変える（SCR-2、SCR-5 の操作：すぐサイドバーに加わる、外れる）。
 * 成功したら invalidateMyCommunities で正しい値に取り直す。失敗したら逆の値で呼んで戻す
 */
export const setJoinedLocally = (c: { id: string; name: string }, joined: boolean) => {
  if (cache === null) return;
  const others = cache.filter((x) => x.id !== c.id);
  cache = joined ? [...others, { id: c.id, name: c.name, unreadCount: 0 }].sort((a, b) => a.name.localeCompare(b.name, "ja")) : others;
  emit();
};

/** fixtureVariant：固定データの出し分け。empty は参加中なし、read は未読数をすべて0、without はその id を外す（未参加） */
export type SidebarFixture = "empty" | "read" | { without: string };

const fixtureList = (v?: SidebarFixture) =>
  v === "empty"
    ? []
    : v === "read"
      ? FIXTURE_COMMUNITIES.map((c) => ({ ...c, unreadCount: 0 }))
      : v
        ? FIXTURE_COMMUNITIES.filter((c) => c.id !== v.without)
        : FIXTURE_COMMUNITIES;

/**
 * list：読み込み中と失敗のときは null（サイドバーは一覧を出さない。「参加中はありません」と誤って出さない）。
 * failed：取得に失敗した（ホームは空の判定ができないので error にする）
 */
export const useMyCommunities = (fixtureVariant?: SidebarFixture) => {
  const fixture = fixtureState();
  const [, setTick] = useState(0);
  useEffect(() => {
    if (fixture) return;
    // 画面を外しても後始末が呼ばれないことがある（hono/jsx/dom 4.13。main.tsx）。
    // 登録したときとパスが変わっていたら、自分で解除する
    const path = location.pathname;
    const l = () => {
      if (location.pathname !== path) {
        listeners.delete(l);
        return;
      }
      setTick((n) => n + 1);
    };
    listeners.add(l);
    if (cache === null && !inflight) void load();
    return () => {
      listeners.delete(l);
    };
  }, [fixture]);
  if (fixture) return { list: fixtureList(fixtureVariant), failed: false };
  return { list: cache, failed: failed && cache === null };
};
