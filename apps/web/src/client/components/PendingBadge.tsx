// CMP-16 判定待ちの印（UI-44）。CMP-3 が使うため先に置く（見本ページへの掲載は 027）
export const PendingBadge = () => (
  <span data-ui="CMP-16" class="inline-flex items-center rounded-full border border-line-soft px-2 py-0.5 text-sm text-ink-muted whitespace-nowrap">
    <span data-ui="CMP-16/label">判定待ち</span>
  </span>
);
