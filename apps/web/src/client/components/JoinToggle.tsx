// CMP-5 参加の切り替え（UI-5, UI-18, UI-46）。名前は「{コミュニティ名}に参加」、参加中は「押すと退会」を補足で読む
import { Icon } from "./icons";

export type JoinToggleProps = { joined?: boolean; communityName?: string; onToggle?: () => void; class?: string };

export const JoinToggle = ({ joined = false, communityName, onToggle, class: extra = "" }: JoinToggleProps) => (
  <button
    type="button"
    data-ui="CMP-5"
    aria-pressed={joined ? "true" : "false"}
    aria-label={communityName ? `${communityName}に参加` : "参加"}
    aria-description={joined ? "押すと退会" : undefined}
    class={`inline-flex min-h-11 min-w-24 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-bold transition duration-(--duration-fast) ease-out motion-safe:active:scale-95 bg-primary text-on-primary aria-pressed:bg-surface-raised aria-pressed:text-ink aria-pressed:border aria-pressed:border-line ${extra}`}
    onClick={onToggle}
  >
    {joined && Icon.check()}
    <span data-ui="CMP-5/label">{joined ? "参加中" : "参加"}</span>
  </button>
);
