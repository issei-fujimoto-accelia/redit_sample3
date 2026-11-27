// SCR-4 投稿の作成（FR-P-1、FR-P-2、FR-T-1、FR-T-2、FR-T-3、FR-M-5、NFR-14）
import { charCount, LIMITS } from "@board/shared";
import { useEffect, useRef, useState } from "hono/jsx/dom";
import { AiBadge } from "../components/AiBadge";
import { AppHeader } from "../components/AppHeader";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Skeleton";
import { StateMessage } from "../components/StateMessage";
import { TextField } from "../components/TextField";
import { PageLayout } from "../layout";
import { api } from "../lib/api";
import { fixtureState } from "../lib/fixture";
import { moderationLabel, rejectedCategory } from "../lib/moderation";
import { FIXTURE_COMMUNITIES } from "../lib/myCommunities";
import { invalidatePostLists } from "../lib/postList";
import { navigate } from "../lib/router";
import { createDraftStore, type Draft, orderCommunities } from "../lib/submit";
import { paths } from "../routes";

type Option = { id: string; name: string };
type Communities = { status: "loading" } | { status: "error" } | { status: "ok"; items: Option[] };
type Send = "idle" | "sending" | "failed";
type Suggest = { status: "idle" } | { status: "loading" } | { status: "ok"; title: string };

const TITLE = LIMITS.postTitle;
const BODY = LIMITS.postBody;
const fmt = (n: number) => n.toLocaleString("ja-JP");

const drafts = () => createDraftStore(window.localStorage);

/**
 * すべてのコミュニティ（参加中を先頭）。ネイティブの選択欄は下へ読み込めないため、5ページ（100件）まで読む（SCR-4.md）。
 * 選んでおきたいコミュニティ（SCR-2 から開いた、下書き）が一覧になければ、1件だけ取って加える。見つからなければ選ばない
 */
const loadCommunities = async (wanted: string | null): Promise<{ items: Option[]; selected: string | null }> => {
  const [mine, first] = await Promise.all([api.api.me.communities.$get(), api.api.communities.$get({ query: { page: "1" } })]);
  if (!mine.ok) throw new Error(String(mine.status));
  if (!first.ok) throw new Error(String(first.status));
  const joined = (await mine.json()).items.map((c) => ({ id: c.id, name: c.name }));
  const page1 = (await first.json()) as { items: Option[]; hasNext: boolean };
  const all: Option[] = page1.items.map((c) => ({ id: c.id, name: c.name }));
  for (let page = 2; page <= 5 && page1.hasNext; page++) {
    const res = await api.api.communities.$get({ query: { page: String(page) } });
    if (!res.ok) throw new Error(String(res.status));
    const { items, hasNext } = (await res.json()) as { items: Option[]; hasNext: boolean };
    all.push(...items.map((c) => ({ id: c.id, name: c.name })));
    if (!hasNext) break;
  }
  const items = orderCommunities(joined, all);
  if (!wanted || items.some((c) => c.id === wanted)) return { items, selected: wanted };
  const one = await api.api.communities[":id"].$get({ param: { id: wanted } });
  if (!one.ok) return { items, selected: null };
  const c = (await one.json()) as Option;
  return { items: [...items, { id: c.id, name: c.name }], selected: c.id };
};

// 固定データ（モックの screens/SCR-4.html と同じ内容）
const F_TITLE = "作り置きは何日まで大丈夫？";
const F_BODY = "日曜にまとめて作っていますが、木曜あたりになると食べてよいのか心配になります。";
const F_COOKING = "seed-cooking";
const fixtureInit = (state: string) => {
  const filled = { communityId: F_COOKING, title: F_TITLE, body: F_BODY };
  const base = { communityId: null as string | null, title: "", body: "", titleCount: undefined as number | undefined, bodyCount: undefined as number | undefined };
  switch (state) {
    case "prefilled":
      return { ...base, communityId: F_COOKING };
    case "draft-restored":
    case "sending":
    case "send-failed":
    case "moderation-rejected":
      return { ...base, ...filled };
    case "ready":
      return { ...base, communityId: F_COOKING, title: F_TITLE };
    case "title-too-long":
      return { ...base, communityId: F_COOKING, title: "一人暮らし10年目、作り置きと冷凍のルールを全部書き出してみたら思ったより長くなったので……", titleCount: 312 };
    case "suggesting":
    case "suggested":
    case "suggest-failed":
      return { ...base, communityId: F_COOKING, body: F_BODY };
    case "body-too-long":
      return { ...base, communityId: F_COOKING, title: F_TITLE, body: "（とても長い本文）", bodyCount: 5020 };
    default:
      return base;
  }
};

export const Submit = () => {
  const fixture = fixtureState();
  const init = fixture ? fixtureInit(fixture) : null;
  const queryCommunity = new URLSearchParams(location.search).get("community");

  // 下書きがあれば復元する（UI-20）。SCR-2 から開いたときは、そのコミュニティを選ぶ
  const [restored] = useState<Draft | null>(() => (fixture ? null : drafts().load()));
  const [communityId, setCommunityId] = useState<string | null>(init ? init.communityId : (queryCommunity ?? restored?.communityId ?? null));
  const [title, setTitle] = useState(init ? init.title : (restored?.title ?? ""));
  const [body, setBody] = useState(init ? init.body : (restored?.body ?? ""));
  const [showRestored, setShowRestored] = useState(fixture ? fixture === "draft-restored" : restored !== null);

  const [communities, setCommunities] = useState<Communities>(() =>
    fixture === "communities-loading"
      ? { status: "loading" }
      : fixture === "communities-error"
        ? { status: "error" }
        : fixture
          ? { status: "ok", items: fixture === "no-communities" ? [] : FIXTURE_COMMUNITIES.map(({ id, name }) => ({ id, name })) }
          : { status: "loading" },
  );
  const [nonce, setNonce] = useState(0);
  const [send, setSend] = useState<Send>(fixture === "sending" ? "sending" : fixture === "send-failed" ? "failed" : "idle");
  // 拒否の理由。undefined は拒否されていない、null は分類なし
  const [rejected, setRejected] = useState<string | null | undefined>(fixture === "moderation-rejected" ? "S10" : undefined);
  const [suggest, setSuggest] = useState<Suggest>(
    fixture === "suggesting" ? { status: "loading" } : fixture === "suggested" ? { status: "ok", title: "作り置きは冷蔵で何日もつ？みんなの目安を教えて" } : { status: "idle" },
  );
  const sending = useRef(false);
  /** 投稿が済んだ（下書きを保たない） */
  const posted = useRef(false);
  /** 提案の要求の番号。最新の結果だけを出す */
  const suggestSeq = useRef(0);

  useEffect(() => {
    if (fixture) return;
    let alive = true;
    setCommunities({ status: "loading" });
    loadCommunities(communityId)
      .then(({ items, selected }) => {
        if (!alive) return;
        setCommunities({ status: "ok", items });
        setCommunityId(selected);
      })
      .catch(() => alive && setCommunities({ status: "error" }));
    return () => {
      alive = false;
    };
  }, [nonce]);

  // 入力のたびに下書きを保つ
  useEffect(() => {
    if (!fixture && !posted.current) drafts().save({ communityId, title, body });
  }, [communityId, title, body]);

  const titleCount = init?.titleCount ?? charCount(title);
  const bodyCount = init?.bodyCount ?? charCount(body);
  const titleTooLong = titleCount > TITLE.max;
  const bodyTooLong = bodyCount > BODY.max;
  const listed = communities.status === "ok" && communities.items.length > 0;
  const canPost = listed && communityId !== null && titleCount >= TITLE.min && !titleTooLong && !bodyTooLong && send !== "sending";
  const bodyEmpty = bodyCount === 0;

  const discard = () => {
    if (!fixture) drafts().clear();
    suggestSeq.current++;
    setSuggest({ status: "idle" });
    setTitle("");
    setBody("");
    setCommunityId(queryCommunity);
    setShowRestored(false);
  };

  // タイトルの提案（FR-T-1、FR-T-3）。失敗や null は案を出さず、入力を続けられる（UI-42）
  const requestSuggestion = async () => {
    if (bodyEmpty || suggest.status === "loading") return;
    const seq = ++suggestSeq.current;
    setSuggest({ status: "loading" });
    try {
      const res = fixture
        ? new Response(JSON.stringify({ title: "作り置きは冷蔵で何日もつ？みんなの目安を教えて" }))
        : await api.api["title-suggestions"].$post({ json: { body: body.trim() } });
      const { title: t } = res.ok ? ((await res.json()) as { title: string | null }) : { title: null };
      // 取得の間に本文を変えたか破棄したら、古い本文の案は出さない
      if (seq === suggestSeq.current) setSuggest(t ? { status: "ok", title: t } : { status: "idle" });
    } catch {
      if (seq === suggestSeq.current) setSuggest({ status: "idle" });
    }
  };

  // 投稿（FR-P-1、FR-P-2）。成功したら下書きを消し、投稿の詳細へ置き換えて移る
  const submit = async () => {
    if (!canPost || !communityId || sending.current) return;
    sending.current = true;
    setSend("sending");
    setRejected(undefined);
    try {
      const res = fixture
        ? Response.error()
        : await api.api.communities[":id"].posts.$post({ param: { id: communityId }, json: { title: title.trim(), body: body.trim() } });
      if (res.status === 422) {
        // モデレーションで拒否された。入力を保つ（UI-43）
        setRejected(rejectedCategory(await res.json()));
        setSend("idle");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const post = (await res.json()) as { id: string };
      posted.current = true;
      drafts().clear();
      invalidatePostLists("home:");
      invalidatePostLists(`community:${communityId}:`);
      navigate(paths.post(communityId, post.id), { replace: true });
    } catch {
      setSend("failed");
    } finally {
      sending.current = false;
    }
  };

  const label = rejected === undefined ? null : moderationLabel(rejected);
  const options = communities.status === "ok" ? communities.items.map((c) => ({ value: c.id, label: `c/${c.name}` })) : [];

  return (
    <PageLayout
      screen="SCR-4"
      header={
        <AppHeader heading="投稿の作成" close={queryCommunity ? paths.community(queryCommunity) : paths.home}>
          <Button size="sm" disabled={!canPost} busy={send === "sending"} onClick={() => void submit()}>
            {send === "failed" ? "再試行" : "投稿する"}
          </Button>
        </AppHeader>
      }
      mainClass="mx-auto flex w-full max-w-feed flex-col gap-5 px-4 pt-4 pb-12"
    >
      {send === "failed" && (
        <p role="alert" class="rounded-md bg-surface-subtle px-4 py-3 text-base text-danger">
          投稿できませんでした。書いた内容は残っています。
        </p>
      )}
      {rejected !== undefined && (
        <div>
          <StateMessage tone="error">
            {label ? `この内容は投稿できませんでした（${label}）。書き直してもう一度投稿できます。` : "この内容は投稿できませんでした。書き直してもう一度投稿できます。"}
          </StateMessage>
        </div>
      )}

      {showRestored && (
        <div data-ui="SCR-4/draft" role="status" class="flex items-center justify-between gap-3 rounded-md bg-surface-subtle px-4 py-1 text-sm">
          <span>下書きを復元しました</span>
          <Button variant="text" size="sm" onClick={discard}>
            破棄
          </Button>
        </div>
      )}

      <div data-ui="SCR-4/community">
        {communities.status === "loading" ? (
          <div aria-busy="true">
            <Skeleton shape="row" count={1} />
          </div>
        ) : communities.status === "error" ? (
          <div class="flex flex-col gap-2">
            <TextField kind="select" label="コミュニティ" placeholder="コミュニティを選ぶ" error="コミュニティを読み込めませんでした。" />
            <div>
              <Button variant="secondary" size="sm" onClick={() => setNonce((n) => n + 1)}>
                再読み込み
              </Button>
            </div>
          </div>
        ) : communities.items.length === 0 ? (
          <div>
            <StateMessage actionLabel="探す" actionHref={paths.explore}>
              コミュニティがありません。探す画面で作れます
            </StateMessage>
          </div>
        ) : (
          <TextField
            kind="select"
            label="コミュニティ"
            placeholder="コミュニティを選ぶ"
            value={communityId ?? undefined}
            options={options}
            onInput={(v) => setCommunityId(v || null)}
          />
        )}
      </div>

      <div data-ui="SCR-4/title">
        <TextField
          label="タイトル"
          placeholder="タイトル"
          value={title}
          max={TITLE.max}
          count={titleCount}
          error={titleTooLong ? `タイトルは${fmt(TITLE.max)}字以内にしてください（あと${fmt(titleCount - TITLE.max)}字減らす）` : undefined}
          onInput={setTitle}
        />
      </div>

      <div data-ui="SCR-4/title-suggest" class="flex flex-col gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" disabled={bodyEmpty || suggest.status === "loading"} busy={suggest.status === "loading"} onClick={() => void requestSuggestion()}>
            AI で提案
          </Button>
          {bodyEmpty && (
            <span id="suggest-hint" class="text-sm text-ink-muted">
              本文を書くと、AI がタイトルを提案できます
            </span>
          )}
        </div>
        {suggest.status === "ok" && (
          <div class="flex flex-col gap-2" role="list" aria-label="タイトルの案" aria-live="polite">
            <div role="listitem">
              <button
                type="button"
                class="flex min-h-11 w-full items-start gap-2 rounded-md border border-line-soft bg-surface-raised px-3 py-2 text-left text-base text-ink hover:border-line"
                onClick={() => {
                  // 案を採用する（FR-T-2）。無視するなら押さずに入力を続ける
                  setTitle(suggest.title);
                  setSuggest({ status: "idle" });
                }}
              >
                <AiBadge class="mt-0.5 shrink-0" />
                <span>{suggest.title}</span>
                <span class="sr-only">（押すとタイトルに入れます）</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div data-ui="SCR-4/body">
        <TextField
          kind="textarea"
          label="本文（任意）"
          placeholder="本文（任意）"
          value={body}
          max={BODY.max}
          count={bodyCount}
          error={bodyTooLong ? `本文は${fmt(BODY.max)}字以内にしてください（あと${fmt(bodyCount - BODY.max)}字減らす）` : undefined}
          onInput={(v) => {
            setBody(v);
            // 本文を変えたら、前の本文の案は消す
            if (suggest.status !== "idle") {
              suggestSeq.current++;
              setSuggest({ status: "idle" });
            }
          }}
        />
      </div>
    </PageLayout>
  );
};
