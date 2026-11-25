// CMP-4 新着の印（UI-4, UI-23, UI-26）
export const NewBadge = ({ count, class: extra = "" }: { count?: string; class?: string }) => (
  <span
    data-ui="CMP-4"
    class={`inline-flex items-center gap-1.5 rounded-full bg-heat-subtle px-2 py-0.5 text-xs font-bold text-primary whitespace-nowrap ${extra}`}
  >
    <span class="size-2 rounded-full bg-heat" aria-hidden="true" />
    <span data-ui="CMP-4/label">{count ? `新着コメント ${count}件` : "新着"}</span>
  </span>
);
