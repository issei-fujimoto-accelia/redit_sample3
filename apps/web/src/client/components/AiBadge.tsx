// CMP-15 AI の印（UI-39, UI-48, UI-49）。文字として読む（「AI、{モデル名}」）
import { Icon } from "./icons";

export const AiBadge = ({ model, class: extra = "" }: { model?: string; class?: string }) => (
  <span data-ui="CMP-15" class={`inline-flex max-w-full items-center gap-1 rounded-full bg-ai-subtle px-2 py-0.5 text-sm whitespace-nowrap ${extra}`}>
    <span class="text-ai">{Icon.spark()}</span>
    <span data-ui="CMP-15/label" class="font-bold text-ai">
      AI
    </span>
    {model && <span class="sr-only">、</span>}
    {model && (
      <span data-ui="CMP-15/model" class="min-w-0 truncate font-normal text-ink-muted" title={model}>
        {model}
      </span>
    )}
  </span>
);
