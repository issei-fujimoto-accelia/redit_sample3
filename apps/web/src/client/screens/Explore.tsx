// SCR-5 コミュニティを探す（FR-C-3、FR-C-4、FR-C-5、FR-C-8、FR-C-9、FR-C-10）
import { useEffect, useState } from "hono/jsx/dom";
import { AppHeader } from "../components/AppHeader";
import { Button } from "../components/Button";
import { JoinToggle } from "../components/JoinToggle";
import { Skeleton } from "../components/Skeleton";
import { StateMessage } from "../components/StateMessage";
import { FeedLayout } from "../layout";
import { api } from "../lib/api";
import { type Community, JOIN_FAILED, LEAVE_FAILED, toggleMembership } from "../lib/community";
import { fixtureState } from "../lib/fixture";
import { showToast } from "../lib/toast";
import { paths } from "../routes";

type ListState = { status: "loading" } | { status: "error" } | { status: "ok"; items: Community[] };

/** 参加者の多い順（API の順）。下へ読み込む操作は設計にないため、5ページ（100件）まで読む（SCR-5.md） */
const loadAll = async (): Promise<Community[]> => {
  const all: Community[] = [];
  for (let page = 1; page <= 5; page++) {
    const res = await api.api.communities.$get({ query: { page: String(page) } });
    if (!res.ok) throw new Error(String(res.status));
    const { items, hasNext } = (await res.json()) as { items: Community[]; hasNext: boolean };
    // 読む間に参加者数が変わると、ページの境目で重なることがある。重なりは除く
    all.push(...items.filter((c) => !all.some((x) => x.id === c.id)));
    if (!hasNext) break;
  }
  return all;
};

// 固定データ（モックの screens/SCR-5.html と同じ内容）
const F: [string, string, string, number, number, boolean][] = [
  ["seed-cats", "ねこ部", "猫との暮らしの小さな発見を持ち寄る場所", 12480, 56, true],
  ["seed-cooking", "自炊のコツ", "毎日のごはんを少し楽に、少しおいしく", 9812, 41, true],
  ["f-movies", "映画の感想", "ネタバレは「ネタバレあり」と書いてから", 8204, 73, false],
  ["f-programming", "はじめてのプログラミング", "どんな初歩の質問でも歓迎します", 7560, 38, false],
  ["seed-camp", "週末キャンプ", "ソロもファミリーも、道具とキャンプ場の話", 6031, 22, true],
  ["f-plants", "植物と暮らす", "観葉植物、ベランダ菜園、枯らした話も", 5377, 19, false],
  ["f-books", "読書会", "今月の一冊と、積ん読の告白", 4918, 12, false],
  ["f-running", "ランニング", "記録自慢も、走れなかった日の話も", 4102, 27, false],
  ["f-boardgames", "ボードゲーム", "遊んだ感想とおすすめの1本", 3644, 9, false],
  ["f-photo", "写真部", "スマホでも一眼でも、今日の一枚", 3210, 31, false],
  ["f-vintage", "古着", "掘り出し物と手入れの方法", 2488, 14, false],
  ["f-travel", "旅のメモ", "行ってよかった場所を短く残す", 1975, 7, false],
];
const fixtureList = (state: string): ListState =>
  state === "loading"
    ? { status: "loading" }
    : state === "error"
      ? { status: "error" }
      : {
          status: "ok",
          items:
            state === "empty"
              ? []
              : F.map(([id, name, description, memberCount, todayPostCount, joined]) => ({
                  id,
                  name,
                  description,
                  memberCount,
                  todayPostCount,
                  joined,
                  unreadCount: 0,
                  createdAt: "2026-01-01T00:00:00Z",
                })),
        };

export const Explore = () => {
  const fixture = fixtureState();
  const [state, setState] = useState<ListState>(() => (fixture ? fixtureList(fixture) : { status: "loading" }));
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (fixture) return;
    let alive = true;
    setState({ status: "loading" });
    loadAll()
      .then((items) => alive && setState({ status: "ok", items }))
      .catch(() => alive && setState({ status: "error" }));
    return () => {
      alive = false;
    };
  }, [nonce]);

  // 固定データの join-failed、leave-failed は、失敗した直後の表示（トースト）を見せる
  useEffect(() => {
    if (fixture === "join-failed") showToast(JOIN_FAILED);
    if (fixture === "leave-failed") showToast(LEAVE_FAILED);
  }, [fixture]);

  const set = (c: Community) => setState((s) => (s.status === "ok" ? { ...s, items: s.items.map((x) => (x.id === c.id ? c : x)) } : s));

  // 参加と退会（FR-C-4、FR-C-5、UI-18、UI-46。lib/community.ts）
  const toggle = (before: Community) =>
    toggleMembership(before, { set, fixture: fixture !== null, fails: fixture === "join-failed" || fixture === "leave-failed" });

  const empty = state.status === "ok" && state.items.length === 0;

  return (
    <FeedLayout
      screen="SCR-5"
      header={<AppHeader heading="コミュニティを探す" postHref={paths.submit} />}
      sidebarCurrent="explore"
      tab="explore"
      mainClass="mx-auto w-full min-w-0 max-w-feed pt-2 pb-28 lg:pb-12"
      ready={state.status !== "loading"}
    >
      <h2 class="sr-only">コミュニティの一覧</h2>
      {!empty && (
        <div data-ui="SCR-5/create" class="flex justify-end py-2">
          <Button variant="secondary" size="sm" href={paths.createCommunity}>
            ＋ コミュニティを作る
          </Button>
        </div>
      )}
      {state.status === "loading" ? (
        <div aria-busy="true" class="pt-2">
          <Skeleton shape="row" count={4} />
        </div>
      ) : state.status === "error" ? (
        <div class="pt-4">
          <StateMessage tone="error" actionLabel="再読み込み" onAction={() => setNonce((n) => n + 1)}>
            コミュニティを読み込めませんでした。再読み込みしてください。
          </StateMessage>
        </div>
      ) : empty ? (
        <div class="pt-4">
          <StateMessage actionLabel="コミュニティを作る" actionHref={paths.createCommunity}>
            まだコミュニティがありません。最初のコミュニティを作りましょう。
          </StateMessage>
        </div>
      ) : (
        <ul data-ui="SCR-5/list" class="flex flex-col">
          {state.items.map((c) => (
            <li key={c.id} class="flex items-center gap-4 border-b border-line-soft py-4">
              <a href={paths.community(c.id)} class="min-w-0 flex-1">
                <p class="truncate text-lg font-bold">c/{c.name}</p>
                <p class="truncate text-base text-ink-muted">{c.description}</p>
                <p class="text-sm text-ink-muted tabular-nums">
                  参加者 {c.memberCount.toLocaleString("ja-JP")}人・今日 {c.todayPostCount.toLocaleString("ja-JP")}件
                </p>
              </a>
              <JoinToggle joined={c.joined} communityName={c.name} onToggle={() => toggle(c)} />
            </li>
          ))}
        </ul>
      )}
    </FeedLayout>
  );
};
