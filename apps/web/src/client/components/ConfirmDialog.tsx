// CMP-17 確認ダイアログ（UI-32, UI-45, UI-50）
// 開いたら cancel にフォーカスし、Tab を中に閉じ込め、Esc で閉じ、閉じたら開いた要素へフォーカスを戻す
import { useEffect, useRef } from "hono/jsx";
import { Button } from "./Button";

export type ConfirmDialogProps = {
  open: boolean;
  busy?: boolean;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

let seq = 0;

export const ConfirmDialog = ({ open, busy, message, confirmLabel, cancelLabel = "やめる", onConfirm, onCancel }: ConfirmDialogProps) => {
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const messageId = useRef(`confirm-message-${++seq}`).current!;

  // キー操作は document で受ける。幕を押してフォーカスが外へ出ても、Tab と Esc が効くようにする
  const state = useRef({ busy, onCancel });
  state.current = { busy, onCancel };

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    dialog.current?.querySelector<HTMLElement>("[data-ui='CMP-17/cancel'] button")?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !state.current?.busy) {
        e.preventDefault();
        state.current?.onCancel();
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = Array.from(dialog.current?.querySelectorAll<HTMLElement>("button:not([disabled])") ?? []);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const inside = dialog.current?.contains(document.activeElement);
      if (!inside) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      // 閉じたら開いた要素へ戻す（UI-50）
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  if (!open) return <div hidden />;

  return (
    <div
      data-ui="CMP-17"
      class="fixed inset-0 z-(--z-dialog) flex items-end justify-center bg-scrim transition duration-(--duration-base) ease-out starting:opacity-0 lg:items-center"
      onMouseDown={(e: MouseEvent) => {
        // 幕を押してもフォーカスを外へ出さない
        if (e.target === e.currentTarget) e.preventDefault();
      }}
    >
      <div
        ref={dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={messageId}
        aria-describedby={messageId}
        class="w-full rounded-t-md bg-surface-raised p-6 shadow-raised lg:max-w-sm lg:rounded-md"
      >
        <p id={messageId} data-ui="CMP-17/message" class="text-base text-ink">
          {message}
        </p>
        <div class="mt-6 flex justify-end gap-2">
          <span data-ui="CMP-17/cancel">
            <Button variant="secondary" disabled={busy} onClick={onCancel}>
              {cancelLabel}
            </Button>
          </span>
          <span data-ui="CMP-17/confirm">
            <Button variant="danger" busy={busy} onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </span>
        </div>
      </div>
    </div>
  );
};
