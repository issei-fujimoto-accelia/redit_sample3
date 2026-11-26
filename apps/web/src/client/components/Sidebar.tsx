// CMP-9 サイドバー（UI-4, UI-11）。デスクトップ幅だけに出す
import type { Child } from "hono/jsx";
import { paths } from "../routes";
import { Icon } from "./icons";

export type SidebarCommunity = { id: string; name: string; unreadCount: number };

const ON = "bg-surface-subtle font-bold text-ink";
const OFF = "text-ink hover:bg-surface-subtle";

/** current は "home"、"explore"、またはコミュニティの id */
/** communities が null のとき（読み込み中、失敗）は一覧を出さない */
export const Sidebar = ({ current = "home", communities }: { current?: string; communities: SidebarCommunity[] | null }) => {
  const link = (key: string, href: string, icon: Child, label: string) => (
    <a href={href} aria-current={current === key ? "page" : undefined} class={`flex min-h-11 items-center gap-3 rounded-md px-3 ${current === key ? ON : OFF}`}>
      {icon}
      {label}
    </a>
  );
  return (
    <nav data-ui="CMP-9" aria-label="サイドバー" class="sticky top-14 hidden h-fit w-60 shrink-0 flex-col gap-1 py-4 lg:flex">
      <div data-ui="CMP-9/nav" class="flex flex-col gap-1">
        {link("home", paths.home, Icon.home(), "ホーム")}
        {link("explore", paths.explore, Icon.explore(), "探す")}
      </div>
      <div data-ui="CMP-9/communities" class="mt-4 flex flex-col gap-1 border-t border-line-soft pt-4">
        <p class="px-3 pb-1 text-xs font-bold text-ink-muted">参加中</p>
        {communities === null ? null : communities.length === 0 ? (
          <p class="px-3 text-sm text-ink-muted text-pretty [word-break:auto-phrase]">参加中のコミュニティはありません</p>
        ) : (
          communities.map(({ id, name, unreadCount }) => (
            <a
              key={id}
              href={paths.community(id)}
              aria-current={current === id ? "page" : undefined}
              class={`flex min-h-11 items-center gap-2 rounded-md px-3 ${current === id ? ON : OFF}`}
            >
              <span class="min-w-0 flex-1 truncate">c/{name}</span>
              {unreadCount > 0 && (
                <span class="inline-flex items-center gap-1 text-sm font-bold text-primary tabular-nums">
                  <span class="size-2 rounded-full bg-heat" aria-hidden="true" />
                  <span class="sr-only">未読</span>
                  {unreadCount > 99 ? "99+" : unreadCount}
                  <span class="sr-only">件</span>
                </span>
              )}
            </a>
          ))
        )}
      </div>
    </nav>
  );
};
