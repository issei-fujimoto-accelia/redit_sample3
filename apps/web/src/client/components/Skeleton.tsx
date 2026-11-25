// CMP-12 仮表示（UI-33）
const Bar = ({ class: c }: { class: string }) => <div class={`${c} rounded-full bg-surface-subtle`} />;

const SHAPES = {
  card: () => (
    <div class="rounded-md border border-line-soft bg-surface-raised p-4">
      <Bar class="h-3 w-1/3" />
      <Bar class="mt-3 h-4 w-5/6" />
      <Bar class="mt-2 h-4 w-2/3" />
      <Bar class="mt-4 h-6 w-1/2" />
    </div>
  ),
  row: () => (
    <div class="flex items-center gap-4 border-b border-line-soft py-4">
      <div class="flex-1">
        <Bar class="h-4 w-1/3" />
        <Bar class="mt-2 h-3 w-2/3" />
      </div>
      <Bar class="h-11 w-24" />
    </div>
  ),
  comment: () => (
    <div class="border-l-2 border-line-soft py-2 pl-3">
      <Bar class="h-3 w-1/4" />
      <Bar class="mt-2 h-4 w-11/12" />
      <Bar class="mt-2 h-4 w-3/5" />
    </div>
  ),
} as const;

export const Skeleton = ({ shape = "card", count = 3 }: { shape?: keyof typeof SHAPES; count?: number }) => (
  <div data-ui="CMP-12" class="flex flex-col gap-4 motion-safe:animate-pulse">
    <span class="sr-only">読み込み中</span>
    <div aria-hidden="true" class="flex flex-col gap-4">
      {Array.from({ length: count }, () => SHAPES[shape]())}
    </div>
  </div>
);
