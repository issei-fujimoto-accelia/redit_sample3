// アイコン（currentColor で描く。読み上げない）。モックの components.js の ICON と同じ形
export const Icon = {
  up: (filled: boolean) => (
    <svg viewBox="0 0 24 24" class="size-5" aria-hidden="true">
      <path d="M12 4 4 13h5v7h6v-7h5z" fill={filled ? "currentColor" : "none"} stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
    </svg>
  ),
  down: (filled: boolean) => (
    <svg viewBox="0 0 24 24" class="size-5" aria-hidden="true">
      <path d="M12 20 4 11h5V4h6v7h5z" fill={filled ? "currentColor" : "none"} stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
    </svg>
  ),
  comment: () => (
    <svg viewBox="0 0 24 24" class="size-5" aria-hidden="true">
      <path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
    </svg>
  ),
  back: () => (
    <svg viewBox="0 0 24 24" class="size-6" aria-hidden="true">
      <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  ),
  close: () => (
    <svg viewBox="0 0 24 24" class="size-6" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  ),
  home: () => (
    <svg viewBox="0 0 24 24" class="size-6" aria-hidden="true">
      <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
    </svg>
  ),
  explore: () => (
    <svg viewBox="0 0 24 24" class="size-6" aria-hidden="true">
      <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="m16 16 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  ),
  plus: () => (
    <svg viewBox="0 0 24 24" class="size-6" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  ),
  check: () => (
    <svg viewBox="0 0 24 24" class="size-4" aria-hidden="true">
      <path d="m5 12 5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  ),
  alert: () => (
    <svg viewBox="0 0 24 24" class="size-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M12 7v6M12 16.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  ),
  spark: () => (
    <svg viewBox="0 0 24 24" class="size-3.5" aria-hidden="true">
      <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" fill="currentColor" />
    </svg>
  ),
  spinner: () => (
    <svg viewBox="0 0 24 24" class="size-4 motion-safe:animate-spin" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3" opacity=".3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
    </svg>
  ),
};
