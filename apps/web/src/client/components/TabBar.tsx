// CMP-8 下部タブ（UI-4, UI-10, UI-12）。モバイル幅だけに出す
import type { Child } from "hono/jsx";
import { paths } from "../routes";
import { Icon } from "./icons";

export type TabKey = "home" | "explore" | "post" | "none";

export const TabBar = ({ current = "home" }: { current?: TabKey }) => {
  const item = (key: TabKey, href: string, icon: Child, label: string) => (
    <a
      href={href}
      data-ui="CMP-8/item"
      aria-current={current === key ? "page" : undefined}
      class={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs ${current === key ? "text-primary font-bold" : "text-ink-muted font-normal"}`}
    >
      {icon}
      <span>{label}</span>
    </a>
  );
  return (
    <nav data-ui="CMP-8" aria-label="主な移動先" class="fixed inset-x-0 bottom-0 z-(--z-sticky) flex border-t border-line-soft bg-surface-raised pb-2 lg:hidden">
      {item("home", paths.home, Icon.home(), "ホーム")}
      {item("explore", paths.explore, Icon.explore(), "探す")}
      {item("post", paths.submit, Icon.plus(), "投稿")}
    </nav>
  );
};
