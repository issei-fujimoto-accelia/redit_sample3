// CMP-10 トースト（UI-18, UI-24, UI-32）
// 文は表示の後に入れる。読み上げの領域（role）を先に置かないと、出現時に読まれないことがあるため
import type { Child } from "hono/jsx";
import { useEffect, useState } from "hono/jsx";
import { Icon } from "./icons";

/** class：画面ごとの位置の調整（SCR-3 は下部固定のコメント入力の上に出す） */
export const Toast = ({ tone = "error", class: extra = "", children }: { tone?: "error" | "info"; class?: string; children: Child }) => {
  const error = tone === "error";
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div
      data-ui="CMP-10"
      role={error ? "alert" : "status"}
      class={`fixed inset-x-4 bottom-20 z-(--z-toast) mx-auto flex min-h-12 max-w-sm items-center gap-3 rounded-md bg-toast px-4 py-3 text-sm text-ink-inverse shadow-raised transition duration-(--duration-base) ease-out starting:opacity-0 motion-safe:starting:translate-y-2 lg:bottom-6 ${extra}`}
    >
      {error && Icon.alert()}
      <span data-ui="CMP-10/message" class="line-clamp-2 text-pretty [word-break:auto-phrase]">
        {ready ? children : null}
      </span>
    </div>
  );
};
