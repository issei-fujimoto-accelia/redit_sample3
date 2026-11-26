// CMP-13 入力欄（UI-2, UI-4, UI-19, UI-47）
import { useState } from "hono/jsx";
import { Icon } from "./icons";

const BORDER = {
  ok: "border-line focus:border-primary",
  error: "border-danger",
  readonly: "border-transparent bg-surface-subtle",
} as const;

let seq = 0;

export type TextFieldProps = {
  label: string;
  hideLabel?: boolean;
  kind?: "text" | "textarea" | "select";
  value?: string;
  placeholder?: string;
  readonly?: boolean;
  /** 文字数の上限。渡すと字数と上限を出す（UI-47） */
  max?: number;
  count?: number;
  error?: string;
  /** select の選択肢 */
  options?: { value: string; label: string }[];
  id?: string;
  onInput?: (value: string) => void;
};

export const TextField = (p: TextFieldProps) => {
  // id は最初の描画で決め、再描画で変えない
  const [autoId] = useState(() => `f-${++seq}`);
  const id = p.id ?? autoId;
  const state = p.readonly ? "readonly" : p.error ? "error" : "ok";
  const base = `w-full rounded-md border bg-surface-raised px-3 text-base text-ink placeholder:text-ink-muted transition-colors duration-(--duration-fast) ease-out ${BORDER[state]}`;
  const described = p.error ? { "aria-invalid": "true", "aria-describedby": `${id}-m` } : {};
  const onInput = (e: Event) => p.onInput?.((e.target as HTMLInputElement).value);
  const kind = p.kind ?? "text";
  const control =
    kind === "textarea" ? (
      <textarea id={id} rows={3} placeholder={p.placeholder} readonly={p.readonly} {...described} class={`${base} min-h-11 py-2 leading-relaxed`} onInput={onInput} value={p.value ?? ""} />
    ) : kind === "select" ? (
      <div class="relative">
        <select id={id} disabled={p.readonly} {...described} class={`${base} min-h-11 appearance-none pr-10 ${p.value ? "" : "text-ink-muted"}`} onChange={onInput}>
          {!p.value && <option value="">{p.placeholder ?? ""}</option>}
          {(p.options ?? []).map((o) => (
            <option value={o.value} selected={o.value === p.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span class="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-ink-muted" aria-hidden="true">
          ▾
        </span>
      </div>
    ) : (
      <input id={id} type="text" value={p.value ?? ""} placeholder={p.placeholder} readonly={p.readonly} {...described} class={`${base} min-h-11`} onInput={onInput} />
    );
  return (
    <div data-ui="CMP-13" class="flex flex-col gap-1">
      <label data-ui="CMP-13/label" for={id} class={p.hideLabel ? "sr-only" : "text-sm font-bold text-ink"}>
        {p.label}
      </label>
      <div data-ui="CMP-13/control">{control}</div>
      {(p.error || p.max) && (
        <div class="flex items-start justify-between gap-3">
          {p.error ? (
            <p id={`${id}-m`} data-ui="CMP-13/message" class="flex items-center gap-1 text-sm text-danger">
              {Icon.alert()}
              {p.error}
            </p>
          ) : (
            <span />
          )}
          {p.max !== undefined && (
            <span data-ui="CMP-13/counter" class={`text-sm tabular-nums ${p.error ? "font-bold text-danger" : "text-ink-muted"}`}>
              {(p.count ?? 0).toLocaleString("ja-JP")}/{p.max.toLocaleString("ja-JP")}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
