// CMP-1 ボタン（UI-5, UI-6, UI-26, UI-35）
import type { Child } from "hono/jsx";
import { Icon } from "./icons";

const VARIANTS = {
  primary: "bg-primary text-on-primary hover:opacity-90",
  secondary: "bg-surface-raised text-ink border border-line hover:bg-surface-subtle",
  text: "text-primary hover:bg-surface-subtle",
  danger: "bg-danger text-on-primary hover:opacity-90",
} as const;
const SIZES = {
  md: "min-h-11 min-w-11 px-5 text-base",
  sm: "min-h-9 px-4 text-sm",
} as const;

export type ButtonProps = {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  href?: string;
  disabled?: boolean;
  busy?: boolean;
  type?: "button" | "submit";
  onClick?: (e: MouseEvent) => void;
  children?: Child;
};

export const Button = ({ variant = "primary", size = "md", href, disabled, busy, type = "button", onClick, children }: ButtonProps) => {
  // 押したときの縮小は reduced-motion では止める（UI-7、UI-33）
  const cls = `inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition duration-(--duration-fast) ease-out motion-safe:active:scale-95 disabled:opacity-50 aria-disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]}`;
  const inner = (
    <>
      {busy && Icon.spinner()}
      <span data-ui="CMP-1/label" class="inline-flex items-center gap-1">{children}</span>
    </>
  );
  if (href) {
    // 押せないリンクは、遷移先とクリックを外し、フォーカスにも止めない（CMP-1 の disabled）
    return disabled ? (
      <a data-ui="CMP-1" role="link" class={cls} aria-disabled="true" aria-busy={busy ? "true" : undefined}>
        {inner}
      </a>
    ) : (
      <a data-ui="CMP-1" href={href} class={cls} aria-busy={busy ? "true" : undefined} onClick={onClick}>
        {inner}
      </a>
    );
  }
  return (
    <button data-ui="CMP-1" type={type} class={cls} disabled={disabled} aria-busy={busy ? "true" : undefined} onClick={onClick}>
      {inner}
    </button>
  );
};
