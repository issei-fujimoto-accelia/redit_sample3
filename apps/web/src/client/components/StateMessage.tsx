// CMP-11 状態の案内（UI-4, UI-28）
import type { Child } from "hono/jsx";
import { Button } from "./Button";
import { Icon } from "./icons";

const TONE = {
  empty: "bg-surface-subtle text-ink",
  done: "text-ink-muted",
  error: "bg-surface-subtle text-danger",
} as const;

export type StateMessageProps = {
  tone?: keyof typeof TONE;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  children: Child;
};

export const StateMessage = ({ tone = "empty", actionLabel, actionHref, onAction, children }: StateMessageProps) => {
  const icon = tone === "error" ? Icon.alert() : tone === "done" ? Icon.check() : null;
  return (
    <div
      data-ui="CMP-11"
      role={tone === "error" ? "alert" : "status"}
      class={`flex flex-col items-center gap-4 rounded-md text-center ${tone === "done" ? "py-3" : "px-6 py-10"} ${TONE[tone]}`}
    >
      <p data-ui="CMP-11/message" class="flex max-w-measure items-center gap-2 text-base">
        {icon}
        <span class="text-pretty [word-break:auto-phrase]">{children}</span>
      </p>
      {actionLabel && (
        <div data-ui="CMP-11/action">
          <Button href={actionHref ?? (onAction ? undefined : "#")} variant={tone === "error" ? "secondary" : "primary"} onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
