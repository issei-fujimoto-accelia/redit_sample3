// CMP-7 アプリヘッダー（UI-5, UI-12）
import type { Child } from "hono/jsx";
import { paths } from "../routes";
import { Button } from "./Button";
import { Icon } from "./icons";

export type AppHeaderProps = { heading: string; back?: string; close?: string; postHref?: string; children?: Child };

export const AppHeader = ({ heading, back, close, postHref, children }: AppHeaderProps) => {
  const home = !back && !close;
  const leading = back ? (
    <a href={back} data-back aria-label="戻る" class="grid min-h-11 min-w-11 place-items-center rounded-full hover:bg-surface-subtle">
      {Icon.back()}
    </a>
  ) : close ? (
    <a href={close} data-back aria-label="閉じる" class="grid min-h-11 min-w-11 place-items-center rounded-full hover:bg-surface-subtle">
      {Icon.close()}
    </a>
  ) : (
    <a href={paths.home} class="flex min-h-11 items-center gap-2 text-lg font-bold text-ink">
      <span class="size-3 rounded-full bg-heat" aria-hidden="true" />
      ひろば
    </a>
  );
  const action = postHref ? (
    <span class="hidden lg:inline-flex">
      <Button href={postHref} size="sm">
        {Icon.plus()}投稿
      </Button>
    </span>
  ) : (
    children
  );
  return (
    <header data-ui="CMP-7" role="banner" class="sticky top-0 z-(--z-sticky) border-b border-line-soft bg-surface">
      <div class="mx-auto flex min-h-14 max-w-page items-center gap-2 px-2 lg:px-4">
        <div data-ui="CMP-7/leading" class="shrink-0">
          {leading}
        </div>
        <h1 data-ui="CMP-7/title" class={`min-w-0 flex-1 truncate ${home ? "sr-only" : "text-lg font-bold"}`}>
          {heading}
        </h1>
        <div data-ui="CMP-7/action" class="ml-auto flex shrink-0 items-center gap-2">
          {action}
        </div>
      </div>
    </header>
  );
};
