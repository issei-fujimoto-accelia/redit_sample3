// 共通部品（CMP）の定義。UI_GUIDELINES.md の7節と components/CMP-N.md に1対1で対応させる。
// - render は HTML 文字列を返すだけにする。データ取得、検証、業務ロジックを書かない。
// - クラス名は完全な文字列で書く（Tailwind が検出できるように）。
// - 色、文字、余白はトークン由来のクラスだけを使う。
const { defineComponent } = window.MockKit;

// ---- アイコン（currentColor で描く。読み上げない） ----
const ICON = {
  up: (filled) => `<svg viewBox="0 0 24 24" class="size-5" aria-hidden="true"><path d="M12 4 4 13h5v7h6v-7h5z" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
  down: (filled) => `<svg viewBox="0 0 24 24" class="size-5" aria-hidden="true"><path d="M12 20 4 11h5V4h6v7h5z" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
  comment: `<svg viewBox="0 0 24 24" class="size-5" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
  back: `<svg viewBox="0 0 24 24" class="size-6" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  close: `<svg viewBox="0 0 24 24" class="size-6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  home: `<svg viewBox="0 0 24 24" class="size-6" aria-hidden="true"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
  explore: `<svg viewBox="0 0 24 24" class="size-6" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" class="size-6" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  check: `<svg viewBox="0 0 24 24" class="size-4" aria-hidden="true"><path d="m5 12 5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" class="size-5 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v6M12 16.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" class="size-3.5" aria-hidden="true"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" fill="currentColor"/></svg>`,
  spinner: `<svg viewBox="0 0 24 24" class="size-4 motion-safe:animate-spin" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3" opacity=".3"/><path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
};
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

// ---- CMP-1 ボタン ----
const BUTTON_VARIANTS = {
  primary: "bg-primary text-on-primary hover:opacity-90",
  secondary: "bg-surface-raised text-ink border border-line hover:bg-surface-subtle",
  text: "text-primary hover:bg-surface-subtle",
  danger: "bg-danger text-on-primary hover:opacity-90",
};
const BUTTON_SIZES = {
  md: "min-h-11 min-w-11 px-5 text-base",
  sm: "min-h-9 px-4 text-sm",
};
defineComponent("ui-button", {
  id: "CMP-1",
  rules: ["UI-5", "UI-6", "UI-26", "UI-35"],
  render: (a, content) => {
    const cls = `inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap
      transition duration-(--duration-fast) ease-out active:scale-95 disabled:opacity-50 aria-disabled:opacity-50
      ${BUTTON_VARIANTS[a.variant || "primary"]} ${BUTTON_SIZES[a.size || "md"]}`;
    const inner = `${(a.busy !== undefined) ? ICON.spinner : ""}<span data-ui="CMP-1/label" class="inline-flex items-center gap-1">${content}</span>`;
    if (a.href) return `<a href="${esc(a.href)}" class="${cls}" ${(a.disabled !== undefined) ? 'aria-disabled="true"' : ""}>${inner}</a>`;
    return `<button type="button" class="${cls}" ${(a.disabled !== undefined) ? "disabled" : ""} ${(a.busy !== undefined) ? 'aria-busy="true"' : ""}>${inner}</button>`;
  },
});

// ---- CMP-2 投票 ----
const VOTE_COUNT = {
  none: "text-ink",
  up: "text-primary font-bold",
  down: "text-cool font-bold",
};
const VOTE_SIZE = {
  md: "text-base",
  sm: "text-sm",
};
defineComponent("ui-vote", {
  id: "CMP-2",
  rules: ["UI-13", "UI-23", "UI-29", "UI-37"],
  render: (a) => {
    const v = a.value || "none";
    const bounce = (a.bounce !== undefined);
    return `
    <div class="inline-flex items-center rounded-full ${VOTE_SIZE[a.size || "md"]}" role="group" aria-label="投票">
      <button type="button" data-ui="CMP-2/up" data-vote="up" aria-pressed="${v === "up"}" aria-label="上向き投票"
        class="grid min-h-11 min-w-11 place-items-center rounded-full text-ink-muted hover:bg-surface-subtle
               transition duration-(--duration-bounce) ease-spring aria-pressed:text-heat ${bounce && v === "up" ? "scale-125" : ""}">
        ${ICON.up(v === "up")}
      </button>
      <span data-ui="CMP-2/count" aria-live="polite" class="min-w-12 text-center tabular-nums ${VOTE_COUNT[v]}">${esc(a.count)}</span>
      <button type="button" data-ui="CMP-2/down" data-vote="down" aria-pressed="${v === "down"}" aria-label="下向き投票"
        class="grid min-h-11 min-w-11 place-items-center rounded-full text-ink-muted hover:bg-surface-subtle
               transition duration-(--duration-bounce) ease-spring aria-pressed:text-cool ${bounce && v === "down" ? "scale-125" : ""}">
        ${ICON.down(v === "down")}
      </button>
    </div>`;
  },
});

// ---- CMP-4 新着の印 ----
defineComponent("ui-new-badge", {
  id: "CMP-4",
  rules: ["UI-4", "UI-23", "UI-26"],
  render: (a) => `
    <span class="inline-flex items-center gap-1.5 rounded-full bg-heat-subtle px-2 py-0.5 text-xs font-bold text-primary whitespace-nowrap">
      <span class="size-2 rounded-full bg-heat" aria-hidden="true"></span>
      <span data-ui="CMP-4/label">${a.count ? `新着コメント ${esc(a.count)}件` : "新着"}</span>
    </span>`,
});

// ---- CMP-3 投稿カード ----
defineComponent("ui-post-card", {
  id: "CMP-3",
  rules: ["UI-14", "UI-15", "UI-22", "UI-27", "UI-44"],
  render: (a) => {
    const unread = (a.unread !== undefined);
    return `
    <article class="group relative rounded-md border border-line-soft bg-surface-raised px-4 pt-3 pb-1 transition-colors duration-(--duration-fast) ease-out hover:border-line active:bg-surface-subtle">
      <div data-ui="CMP-3/meta" class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
        ${unread ? "<ui-new-badge></ui-new-badge>" : ""}
        <span class="flex max-w-full min-w-0 items-center gap-x-2">${a.community ? `<a href="${esc(a.communityHref || "#")}" class="relative z-10 block min-h-6 min-w-0 truncate leading-6 font-bold text-ink hover:underline" data-rules="UI-38">c/${esc(a.community)}</a><span aria-hidden="true">・</span>` : ""}<span class="shrink-0 whitespace-nowrap">${esc(a.time)}</span></span>
        ${(a.moderationPending !== undefined) ? "<ui-pending-badge></ui-pending-badge>" : ""}
      </div>
      <h2 data-ui="CMP-3/title" class="mt-1 text-lg ${unread ? "font-bold" : "font-normal"} text-ink line-clamp-3">
        <a href="${esc(a.href)}" class="rounded-sm hover:underline after:absolute after:inset-0 after:rounded-md">${esc(a.title)}</a>
      </h2>
      ${a.excerpt ? `<p data-ui="CMP-3/excerpt" class="mt-1 max-w-measure text-base text-ink-muted line-clamp-2">${esc(a.excerpt)}</p>` : ""}
      <div data-ui="CMP-3/actions" class="relative z-10 mt-1 -ml-3 flex w-fit flex-wrap items-center gap-x-3">
        <ui-vote count="${esc(a.votes)}" value="${esc(a.vote || "none")}"></ui-vote>
        <a href="${esc(a.href)}" class="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm text-ink-muted hover:bg-surface-subtle tabular-nums">
          ${ICON.comment}<span>${esc(a.comments)}<span class="sr-only">件のコメント</span></span>
        </a>
        ${a.newComments ? `<ui-new-badge class="mb-2 ml-3 md:mb-0 md:ml-0" count="${esc(a.newComments)}"></ui-new-badge>` : ""}
      </div>
    </article>`;
  },
});

// ---- CMP-5 参加の切り替え ----
defineComponent("ui-join-toggle", {
  id: "CMP-5",
  rules: ["UI-18", "UI-5", "UI-46"],
  render: (a) => {
    const joined = (a.joined !== undefined);
    return `
    <button type="button" data-join aria-pressed="${joined}" aria-label="${esc(a.ariaLabel || "参加")}"${joined ? ' aria-description="押すと退会"' : ""}
      class="inline-flex min-h-11 min-w-24 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-bold
             transition duration-(--duration-fast) ease-out active:scale-95
             bg-primary text-on-primary aria-pressed:bg-surface-raised aria-pressed:text-ink aria-pressed:border aria-pressed:border-line">
      ${joined ? ICON.check : ""}<span data-ui="CMP-5/label">${joined ? "参加中" : "参加"}</span>
    </button>`;
  },
});

// ---- CMP-6 並びの切り替え ----
defineComponent("ui-sort-tabs", {
  id: "CMP-6",
  rules: ["UI-28", "UI-5"],
  render: (a) => {
    const v = a.value || "new";
    const opt = (key, label) => `
      <button type="button" role="radio" data-sort aria-checked="${v === key}" data-ui="CMP-6/option"
        class="min-h-11 rounded-full px-4 text-sm font-bold text-ink-muted transition-colors duration-(--duration-fast) ease-out
               hover:bg-surface-subtle aria-checked:bg-ink aria-checked:text-ink-inverse">${label}</button>`;
    return `<div role="radiogroup" aria-label="並び" class="inline-flex gap-1">${opt("new", "新着順")}${opt("top", "人気順")}</div>`;
  },
});

// ---- CMP-7 アプリヘッダー ----
defineComponent("ui-app-header", {
  id: "CMP-7",
  rules: ["UI-12", "UI-5"],
  render: (a, content) => {
    let leading;
    if (a.back) leading = `<a href="${esc(a.back)}" aria-label="戻る" class="grid min-h-11 min-w-11 place-items-center rounded-full hover:bg-surface-subtle">${ICON.back}</a>`;
    else if (a.close) leading = `<a href="${esc(a.close)}" aria-label="閉じる" class="grid min-h-11 min-w-11 place-items-center rounded-full hover:bg-surface-subtle">${ICON.close}</a>`;
    else leading = `<a href="SCR-1.html" class="flex min-h-11 items-center gap-2 text-lg font-bold text-ink"><span class="size-3 rounded-full bg-heat" aria-hidden="true"></span>ひろば</a>`;
    const home = !a.back && !a.close;
    const action = a.postHref
      ? `<span class="hidden lg:inline-flex"><ui-button href="${esc(a.postHref)}" size="sm">${ICON.plus}投稿</ui-button></span>`
      : content;
    return `
    <header role="banner" class="sticky top-0 z-(--z-sticky) border-b border-line-soft bg-surface">
      <div class="mx-auto flex min-h-14 max-w-page items-center gap-2 px-2 lg:px-4">
        <div data-ui="CMP-7/leading" class="shrink-0">${leading}</div>
        <h1 data-ui="CMP-7/title" class="min-w-0 flex-1 truncate ${home ? "sr-only" : "text-lg font-bold"}">${esc(a.heading)}</h1>
        <div data-ui="CMP-7/action" class="ml-auto flex shrink-0 items-center gap-2">${action || ""}</div>
      </div>
    </header>`;
  },
});

// ---- CMP-8 下部タブ ----
const TAB_ITEM = {
  on: "text-primary font-bold",
  off: "text-ink-muted font-normal",
};
defineComponent("ui-tabbar", {
  id: "CMP-8",
  rules: ["UI-10", "UI-12", "UI-4"],
  render: (a) => {
    const cur = a.current || "home";
    const base = a.base || "";
    const item = (key, href, icon, label) => `
      <a href="${base}${href}" data-ui="CMP-8/item" ${cur === key ? 'aria-current="page"' : ""}
        class="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs ${cur === key ? TAB_ITEM.on : TAB_ITEM.off}">${icon}<span>${label}</span></a>`;
    return `
    <nav aria-label="主な移動先" class="fixed inset-x-0 bottom-0 z-(--z-sticky) flex border-t border-line-soft bg-surface-raised pb-2 lg:hidden">
      ${item("home", "SCR-1.html", ICON.home, "ホーム")}${item("explore", "SCR-5.html", ICON.explore, "探す")}${item("post", "SCR-4.html", ICON.plus, "投稿")}
    </nav>`;
  },
});

// ---- CMP-9 サイドバー ----
const SIDEBAR_COMMUNITIES = [
  ["ねこ部", 3],
  ["自炊のコツ", 12],
  ["週末キャンプ", 1],
];
const SIDE_ITEM = {
  on: "bg-surface-subtle font-bold text-ink",
  off: "text-ink hover:bg-surface-subtle",
};
defineComponent("ui-sidebar", {
  id: "CMP-9",
  rules: ["UI-11", "UI-4"],
  render: (a) => {
    const cur = a.current || "home";
    const base = a.base || "";
    const link = (key, href, icon, label) =>
      `<a href="${base}${href}" ${cur === key ? 'aria-current="page"' : ""} class="flex min-h-11 items-center gap-3 rounded-md px-3 ${cur === key ? SIDE_ITEM.on : SIDE_ITEM.off}">${icon}${label}</a>`;
    const list = (a.empty !== undefined)
      ? `<p class="px-3 text-sm text-ink-muted text-pretty [word-break:auto-phrase]">参加中のコミュニティはありません</p>`
      : SIDEBAR_COMMUNITIES.filter(([name]) => name !== a.without).map(([name, count]) => [name, (a.read !== undefined) ? 0 : count]).map(([name, n]) => `
        <a href="${base}SCR-2.html" ${cur === name ? 'aria-current="page"' : ""} class="flex min-h-11 items-center gap-2 rounded-md px-3 ${cur === name ? SIDE_ITEM.on : SIDE_ITEM.off}">
          <span class="min-w-0 flex-1 truncate">c/${name}</span>
          ${n ? `<span class="inline-flex items-center gap-1 text-sm font-bold text-primary tabular-nums"><span class="size-2 rounded-full bg-heat" aria-hidden="true"></span>${n > 99 ? "99+" : n}<span class="sr-only">件の未読</span></span>` : ""}
        </a>`).join("");
    return `
    <nav aria-label="サイドバー" class="sticky top-14 hidden h-fit w-60 shrink-0 flex-col gap-1 py-4 lg:flex">
      <div data-ui="CMP-9/nav" class="flex flex-col gap-1">${link("home", "SCR-1.html", ICON.home, "ホーム")}${link("explore", "SCR-5.html", ICON.explore, "探す")}</div>
      <div data-ui="CMP-9/communities" class="mt-4 flex flex-col gap-1 border-t border-line-soft pt-4">
        <p class="px-3 pb-1 text-xs font-bold text-ink-muted">参加中</p>${list}
      </div>
    </nav>`;
  },
});

// ---- CMP-10 トースト ----
defineComponent("ui-toast", {
  id: "CMP-10",
  rules: ["UI-18", "UI-24", "UI-32"],
  render: (a, content) => {
    const error = (a.tone || "error") === "error";
    return `
    <div role="${error ? "alert" : "status"}"
      class="fixed inset-x-4 bottom-20 z-(--z-toast) mx-auto flex min-h-12 max-w-sm items-center gap-3 rounded-md bg-toast px-4 py-3 text-sm text-ink-inverse shadow-raised lg:bottom-6">
      ${error ? ICON.alert : ""}<span data-ui="CMP-10/message" class="line-clamp-2 text-pretty [word-break:auto-phrase]">${content}</span>
    </div>`;
  },
});

// ---- CMP-11 状態の案内 ----
const STATE_TONE = {
  empty: "bg-surface-subtle text-ink",
  done: "text-ink-muted",
  error: "bg-surface-subtle text-danger",
};
defineComponent("ui-state-message", {
  id: "CMP-11",
  rules: ["UI-4", "UI-28"],
  render: (a, content) => {
    const tone = a.tone || "empty";
    const icon = tone === "error" ? ICON.alert : tone === "done" ? ICON.check : "";
    const btn = a.actionLabel
      ? `<div data-ui="CMP-11/action"><ui-button href="${esc(a.actionHref || "#")}" variant="${tone === "error" ? "secondary" : "primary"}">${esc(a.actionLabel)}</ui-button></div>`
      : "";
    const pad = tone === "done" ? "py-3" : "px-6 py-10";
    return `
    <div role="${tone === "error" ? "alert" : "status"}" class="flex flex-col items-center gap-4 rounded-md text-center ${pad} ${STATE_TONE[tone]}">
      <p data-ui="CMP-11/message" class="flex max-w-measure items-center gap-2 text-base">${icon}<span class="text-pretty [word-break:auto-phrase]">${content}</span></p>${btn}
    </div>`;
  },
});

// ---- CMP-12 仮表示 ----
const SKELETON = {
  card: `<div class="rounded-md border border-line-soft bg-surface-raised p-4"><div class="h-3 w-1/3 rounded-full bg-surface-subtle"></div><div class="mt-3 h-4 w-5/6 rounded-full bg-surface-subtle"></div><div class="mt-2 h-4 w-2/3 rounded-full bg-surface-subtle"></div><div class="mt-4 h-6 w-1/2 rounded-full bg-surface-subtle"></div></div>`,
  row: `<div class="flex items-center gap-4 border-b border-line-soft py-4"><div class="flex-1"><div class="h-4 w-1/3 rounded-full bg-surface-subtle"></div><div class="mt-2 h-3 w-2/3 rounded-full bg-surface-subtle"></div></div><div class="h-11 w-24 rounded-full bg-surface-subtle"></div></div>`,
  comment: `<div class="border-l-2 border-line-soft py-2 pl-3"><div class="h-3 w-1/4 rounded-full bg-surface-subtle"></div><div class="mt-2 h-4 w-11/12 rounded-full bg-surface-subtle"></div><div class="mt-2 h-4 w-3/5 rounded-full bg-surface-subtle"></div></div>`,
};
defineComponent("ui-skeleton", {
  id: "CMP-12",
  rules: ["UI-33"],
  render: (a) => {
    const n = Number(a.count || 3);
    return `<div class="flex flex-col gap-4 motion-safe:animate-pulse"><span class="sr-only">読み込み中</span><div aria-hidden="true" class="flex flex-col gap-4">${SKELETON[a.shape || "card"].repeat(n)}</div></div>`;
  },
});

// ---- CMP-13 入力欄 ----
const FIELD_BORDER = {
  ok: "border-line focus:border-primary",
  error: "border-danger",
  readonly: "border-transparent bg-surface-subtle",
};
defineComponent("ui-text-field", {
  id: "CMP-13",
  rules: ["UI-2", "UI-19", "UI-4"],
  render: (a) => {
    const id = "f-" + Math.random().toString(36).slice(2, 8);
    const err = a.error;
    const state = (a.readonly !== undefined) ? "readonly" : err ? "error" : "ok";
    const base = `w-full rounded-md border bg-surface-raised px-3 text-base text-ink placeholder:text-ink-muted
      transition-colors duration-(--duration-fast) ease-out ${FIELD_BORDER[state]}`;
    const ro = (a.readonly !== undefined) ? "readonly" : "";
    const desc = err ? `aria-invalid="true" aria-describedby="${id}-m"` : "";
    const kind = a.kind || "text";
    let control;
    if (kind === "textarea") control = `<textarea id="${id}" rows="3" placeholder="${esc(a.placeholder)}" ${ro} ${desc} class="${base} min-h-11 py-2 leading-relaxed">${esc(a.value)}</textarea>`;
    else if (kind === "select") control = `<div class="relative"><select id="${id}" ${desc} class="${base} min-h-11 appearance-none pr-10 ${a.value ? "" : "text-ink-muted"}"><option>${esc(a.value || a.placeholder || "")}</option></select><span class="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-ink-muted" aria-hidden="true">▾</span></div>`;
    else control = `<input id="${id}" type="text" value="${esc(a.value)}" placeholder="${esc(a.placeholder)}" ${ro} ${desc} class="${base} min-h-11">`;
    const counter = a.max
      ? `<span data-ui="CMP-13/counter" class="text-sm tabular-nums ${err ? "font-bold text-danger" : "text-ink-muted"}">${esc(a.count || "0")}/${esc(a.max)}</span>`
      : "";
    return `
    <div class="flex flex-col gap-1">
      <label data-ui="CMP-13/label" for="${id}" class="${(a.hideLabel !== undefined) ? "sr-only" : "text-sm font-bold text-ink"}">${esc(a.label)}</label>
      <div data-ui="CMP-13/control">${control}</div>
      ${err || counter ? `<div class="flex items-start justify-between gap-3">
        ${err ? `<p id="${id}-m" data-ui="CMP-13/message" class="flex items-center gap-1 text-sm text-danger">${ICON.alert}${esc(err)}</p>` : "<span></span>"}
        ${counter}
      </div>` : ""}
    </div>`;
  },
});

// ---- CMP-14 コメント ----
const RAIL = {
  1: "border-heat",
  2: "border-cool",
  3: "border-depth-green",
  4: "border-depth-amber",
  5: "border-depth-gray",
};
defineComponent("ui-comment", {
  id: "CMP-14",
  rules: ["UI-2", "UI-3", "UI-15", "UI-30", "UI-39", "UI-40", "UI-44", "UI-45"],
  render: (a, content) => {
    const depth = Math.min(Number(a.depth || 1), 5);
    const replying = (a.replying !== undefined);
    const sending = (a.sending !== undefined);
    const glow = (a.glow !== undefined);
    const ai = (a.ai !== undefined);
    const deleted = (a.deleted !== undefined);
    const own = (a.own !== undefined) && !deleted;
    // 入れ子の返信も同じ印を含むため、最初の印だけで分ける。<!--reply--> は返信の入力（SCR-3/reply）
    const mark = content.indexOf("<!--children-->");
    const head = mark < 0 ? content : content.slice(0, mark);
    const children = mark < 0 ? "" : content.slice(mark + "<!--children-->".length).trim();
    const rmark = head.indexOf("<!--reply-->");
    const body = rmark < 0 ? head : head.slice(0, rmark);
    const replyForm = rmark < 0 ? "" : head.slice(rmark + "<!--reply-->".length);
    const more = a.more
      ? `<div class="mt-1"><ui-button variant="text" size="sm">続きの返信 ${esc(a.more)}件</ui-button></div>`
      : "";
    const name = deleted ? "削除されたコメント" : ai ? "AI のコメント" : `${esc(a.author)}のコメント`;
    const who = deleted ? "" : ai
      ? `<ui-ai-badge${a.model ? ` model="${esc(a.model)}"` : ""}></ui-ai-badge><span aria-hidden="true">・</span>`
      : `<span class="font-bold text-ink">${esc(a.author)}</span><span aria-hidden="true">・</span>`;
    const actions = deleted ? "" : `
          <div data-ui="CMP-14/actions" class="-ml-3 flex items-center gap-1">
            <ui-vote size="sm" count="${esc(a.votes)}" value="${esc(a.vote || "none")}"></ui-vote>
            <a href="SCR-3.html?state=replying" class="inline-flex min-h-11 items-center rounded-full px-3 text-sm ${replying ? "font-bold text-primary" : "text-ink-muted hover:bg-surface-subtle"}">返信</a>
            ${own ? `<ui-button variant="text" size="sm" href="SCR-3.html?state=delete-confirm">削除</ui-button>` : ""}
          </div>`;
    return `
    <li aria-label="${name}" class="list-none">
      <article class="relative border-l-2 pl-3 ${RAIL[depth]}">
        <span data-ui="CMP-14/rail" aria-hidden="true" class="sr-only"></span>
        <div data-glow="${glow}" class="rounded-md px-2 py-2 transition-colors duration-(--duration-glow) ease-out ${glow ? "bg-heat-subtle" : ""} ${replying ? "bg-surface-subtle" : ""} ${sending ? "opacity-60" : ""}">
          <div data-ui="CMP-14/meta" class="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            ${(a.new !== undefined) ? "<ui-new-badge></ui-new-badge>" : ""}
            ${who}<span>${sending ? "送信中" : esc(a.time)}</span>
            ${(a.moderationPending !== undefined) ? "<ui-pending-badge></ui-pending-badge>" : ""}
          </div>
          <div data-ui="CMP-14/body" class="mt-1 max-w-measure text-base ${deleted ? "text-ink-muted" : "text-ink"}">${deleted ? "このコメントは削除されました" : body}</div>
          ${actions}
          ${a.aiPending ? `<p data-ui="CMP-14/ai-pending" role="status" class="mt-1 flex items-center gap-2 text-sm text-ink-muted"><ui-ai-badge></ui-ai-badge>${a.aiPending === "late" ? "AI の返信はまだ届いていません。少し後に開き直すと表示されます。" : "AI が返信を作成中です"}</p>` : ""}
          ${replyForm}
        </div>
        ${children ? `<ol class="mt-1 flex flex-col gap-1">${children}</ol>` : ""}${more}
      </article>
    </li>`;
  },
});

// ---- CMP-15 AI の印 ----
defineComponent("ui-ai-badge", {
  id: "CMP-15",
  rules: ["UI-39", "UI-48", "UI-49"],
  render: (a) => `
    <span class="inline-flex max-w-full items-center gap-1 rounded-full bg-ai-subtle px-2 py-0.5 text-sm whitespace-nowrap">
      <span class="text-ai">${ICON.spark}</span><span data-ui="CMP-15/label" class="font-bold text-ai">AI</span>${a.model ? `<span class="sr-only">、</span>` : ""}
      ${a.model ? `<span data-ui="CMP-15/model" class="min-w-0 truncate font-normal text-ink-muted" title="${esc(a.model)}">${esc(a.model)}</span>` : ""}
    </span>`,
});

// ---- CMP-16 判定待ちの印 ----
defineComponent("ui-pending-badge", {
  id: "CMP-16",
  rules: ["UI-44"],
  render: () => `
    <span class="inline-flex items-center rounded-full border border-line-soft px-2 py-0.5 text-sm text-ink-muted whitespace-nowrap">
      <span data-ui="CMP-16/label">判定待ち</span>
    </span>`,
});

// ---- CMP-17 確認ダイアログ ----
defineComponent("ui-confirm", {
  id: "CMP-17",
  rules: ["UI-45", "UI-50", "UI-32"],
  render: (a) => {
    if (a.open === undefined) return `<div hidden></div>`;
    const busy = (a.busy !== undefined);
    return `
    <div class="fixed inset-0 z-(--z-dialog) flex items-end justify-center bg-scrim lg:items-center">
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-message" aria-describedby="confirm-message"
        class="w-full rounded-t-md bg-surface-raised p-6 shadow-raised lg:max-w-sm lg:rounded-md">
        <p id="confirm-message" data-ui="CMP-17/message" class="text-base text-ink">${esc(a.message)}</p>
        <div class="mt-6 flex justify-end gap-2">
          <span data-ui="CMP-17/cancel">${busy ? `<ui-button variant="secondary" disabled>` : `<ui-button variant="secondary" href="SCR-3.html?state=own" data-confirm-cancel>`}${esc(a.cancelLabel || "やめる")}</ui-button></span>
          <span data-ui="CMP-17/confirm"><ui-button variant="danger" ${busy ? "busy" : ""}>${esc(a.confirmLabel)}</ui-button></span>
        </div>
      </div>
    </div>`;
  },
});

// ---- 見た目の確認に要る最小の操作（データは変えない） ----
document.addEventListener("click", (e) => {
  const vote = e.target.closest("[data-vote]");
  if (vote) {
    const group = vote.parentElement;
    const on = vote.getAttribute("aria-pressed") !== "true";
    group.querySelectorAll("[data-vote]").forEach((b) => b.setAttribute("aria-pressed", "false"));
    vote.setAttribute("aria-pressed", String(on));
    if (on) {
      vote.classList.add("scale-125");
      setTimeout(() => vote.classList.remove("scale-125"), 150);
    }
    return;
  }
  const join = e.target.closest("[data-join]");
  if (join) {
    const on = join.getAttribute("aria-pressed") !== "true";
    join.setAttribute("aria-pressed", String(on));
    join.querySelector("[data-ui='CMP-5/label']").textContent = on ? "参加中" : "参加";
    if (on) join.setAttribute("aria-description", "押すと退会"); else join.removeAttribute("aria-description");
    return;
  }
  const sort = e.target.closest("[data-sort]");
  if (sort) sort.parentElement.querySelectorAll("[data-sort]").forEach((b) => b.setAttribute("aria-checked", String(b === sort)));
});
// 新着コメントの光を一度だけ消していく（UI-30）
// 確認ダイアログ：開いたら cancel にフォーカス、Esc で閉じる（UI-50。Tab の閉じ込めは実装で行う）
document.addEventListener("keydown", (e) => {
  const cancel = document.querySelector("[role='alertdialog'] [data-confirm-cancel] a");
  if (e.key === "Escape" && cancel) location.href = cancel.href;
});
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => document.querySelector("[role='alertdialog'] [data-confirm-cancel] a")?.focus(), 0);
  setTimeout(() => document.querySelectorAll('[data-glow="true"]').forEach((el) => el.classList.remove("bg-heat-subtle")), 400);
});
