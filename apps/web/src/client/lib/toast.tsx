// トーストの表示の管理（CMP-10、UI-18、UI-32）。表示は4秒、退出は duration-base の ease-in で消す
import { useSyncExternalStore } from "hono/jsx/dom";
import { Toast } from "../components/Toast";

type Item = { id: number; message: string; tone: "error" | "info"; leaving: boolean };

let items: Item[] = [];
let seq = 0;
const listeners = new Set<() => void>();
const set = (next: Item[]) => {
  items = next;
  for (const l of listeners) l();
};

const SHOW_MS = 4000;
/** 退出の動きの長さ。theme の --duration-base を読む */
const leaveMs = () => {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--duration-base").trim();
  const n = Number.parseFloat(v);
  return Number.isNaN(n) ? 200 : v.endsWith("ms") ? n : n * 1000;
};

export const showToast = (message: string, tone: "error" | "info" = "error") => {
  const id = ++seq;
  // 同時に出すのは1つだけ（新しいものに置き換える）
  set([{ id, message, tone, leaving: false }]);
  setTimeout(() => {
    set(items.map((i) => (i.id === id ? { ...i, leaving: true } : i)));
    setTimeout(() => set(items.filter((i) => i.id !== id)), leaveMs());
  }, SHOW_MS);
};

/** screen：今の画面の ID。モックと同じく SCR-N/toast の領域で包む */
export const ToastHost = ({ screen }: { screen: string }) => {
  const list = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => items,
  );
  return (
    <>
      {list.map((i) => (
        <div key={i.id} data-ui={`${screen}/toast`} class={i.leaving ? "transition-opacity duration-(--duration-base) ease-in opacity-0" : ""}>
          <Toast tone={i.tone} class={screen === "SCR-3" ? "bottom-36 lg:bottom-6" : ""}>
            {i.message}
          </Toast>
        </div>
      ))}
    </>
  );
};
