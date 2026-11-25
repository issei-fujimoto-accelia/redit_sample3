// CMP-6 並びの切り替え（UI-5, UI-28）。radiogroup：選択中だけ Tab で止め、左右の矢印キーで選ぶ
export type Sort = "new" | "top";

const OPTIONS: [Sort, string][] = [
  ["new", "新着順"],
  ["top", "人気順"],
];

export const SortTabs = ({ value = "new", onChange, class: extra = "" }: { value?: Sort; onChange?: (v: Sort) => void; class?: string }) => {
  const onKeyDown = (e: KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const i = OPTIONS.findIndex(([k]) => k === value);
    const step = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
    const next = OPTIONS[(i + step + OPTIONS.length) % OPTIONS.length][0];
    onChange?.(next);
    const group = (e.currentTarget as HTMLElement).closest('[role="radiogroup"]');
    requestAnimationFrame(() => group?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
  };
  return (
    <div data-ui="CMP-6" role="radiogroup" aria-label="並び" class={`inline-flex gap-1 ${extra}`}>
      {OPTIONS.map(([key, label]) => (
        <button
          type="button"
          role="radio"
          aria-checked={value === key ? "true" : "false"}
          tabindex={value === key ? 0 : -1}
          data-ui="CMP-6/option"
          class="min-h-11 rounded-full px-4 text-sm font-bold text-ink-muted transition-colors duration-(--duration-fast) ease-out hover:bg-surface-subtle aria-checked:bg-ink aria-checked:text-ink-inverse"
          onClick={() => onChange?.(key)}
          onKeyDown={onKeyDown}
        >
          {label}
        </button>
      ))}
    </div>
  );
};
