// CMP-2 投票（UI-13, UI-23, UI-29, UI-37）。押すとすぐに表示を変える（UI-18）のは呼ぶ側が値を変えて行う
import { useState } from "hono/jsx";
import { Icon } from "./icons";

export type VoteValue = "none" | "up" | "down";

const COUNT = { none: "text-ink", up: "text-primary font-bold", down: "text-cool font-bold" } as const;
const SIZE = { md: "text-base", sm: "text-sm" } as const;

export type VoteProps = {
  count: string;
  value?: VoteValue;
  size?: keyof typeof SIZE;
  /** 弾む動きを見せている瞬間（見本ページでの確認用） */
  bounce?: boolean;
  onVote?: (direction: "up" | "down") => void;
  class?: string;
};

export const Vote = ({ count, value = "none", size = "md", bounce = false, onVote, class: extra = "" }: VoteProps) => {
  // 押した向きを一瞬だけ拡大する（UI-29）。reduced-motion では拡大しない（motion-safe、UI-33）
  const [pressed, setPressed] = useState<"up" | "down" | null>(null);
  const press = (dir: "up" | "down") => {
    setPressed(dir);
    setTimeout(() => setPressed(null), 150);
    onVote?.(dir);
  };
  const button = (dir: "up" | "down") => {
    const on = value === dir;
    const big = (bounce && on) || pressed === dir;
    return (
      <button
        type="button"
        data-ui={`CMP-2/${dir}`}
        aria-pressed={on ? "true" : "false"}
        aria-label={`${dir === "up" ? "上向き投票" : "下向き投票"}、${count}`}
        class={`grid min-h-11 min-w-11 place-items-center rounded-full text-ink-muted hover:bg-surface-subtle transition duration-(--duration-bounce) ease-spring ${dir === "up" ? "aria-pressed:text-heat" : "aria-pressed:text-cool"} ${big ? "motion-safe:scale-125" : ""}`}
        onClick={() => press(dir)}
      >
        {dir === "up" ? Icon.up(on) : Icon.down(on)}
      </button>
    );
  };
  return (
    <div data-ui="CMP-2" class={`inline-flex items-center rounded-full ${SIZE[size]} ${extra}`} role="group" aria-label="投票">
      {button("up")}
      <span data-ui="CMP-2/count" aria-live="polite" class={`min-w-10 text-center tabular-nums ${COUNT[value]}`}>
        {count}
      </span>
      {button("down")}
    </div>
  );
};
