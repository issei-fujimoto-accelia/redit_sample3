// コメントの入力（SCR-3/composer：投稿へのコメント、SCR-3/reply：コメントへの返信。UI-17、UI-19、UI-43、UI-47）
// 入力、送信中、送信の失敗、拒否の理由の状態を、それぞれの入力欄が持つ
import { charCount, LIMITS } from "@board/shared";
import { useRef, useState } from "hono/jsx/dom";
import { Button } from "../components/Button";
import { StateMessage } from "../components/StateMessage";
import { TextField } from "../components/TextField";
import { moderationLabel } from "../lib/moderation";

const MAX = LIMITS.commentBody.max;

export type Send = "idle" | "sending" | "failed";
/** 送信の結果。rejected はモデレーションの拒否（category は分類。なければ null） */
export type SendResult = { kind: "ok" } | { kind: "failed" } | { kind: "rejected"; category: string | null } | { kind: "cancelled" };

type Props = {
  variant: "composer" | "reply";
  inputId: string;
  placeholder: string;
  onSubmit: (body: string) => Promise<SendResult>;
  onCancel?: () => void;
  /** 固定データの初期の表示 */
  initial?: { text?: string; send?: Send; rejected?: string | null; count?: number };
};

const rejectedText = (category: string | null) => {
  const label = moderationLabel(category);
  return label
    ? `この内容は送信できませんでした（${label}）。書き直してもう一度送信できます。`
    : "この内容は送信できませんでした。書き直してもう一度送信できます。";
};

export const CommentForm = (p: Props) => {
  const [text, setText] = useState(p.initial?.text ?? "");
  const [send, setSend] = useState<Send>(p.initial?.send ?? "idle");
  // 拒否の理由。undefined は拒否されていない、null は分類なし
  const [rejected, setRejected] = useState<string | null | undefined>(p.initial?.rejected);

  const count = p.initial?.count ?? charCount(text);
  const tooLong = count > MAX;
  const canSend = count >= LIMITS.commentBody.min && !tooLong && send !== "sending";

  // 描画を待たずに送信中かを判定し、二重に送らない
  const busy = useRef(false);
  const submit = async () => {
    if (!canSend || busy.current) return;
    busy.current = true;
    const body = text.trim();
    setSend("sending");
    setRejected(undefined);
    const result = await p.onSubmit(body).finally(() => {
      busy.current = false;
    });
    if (result.kind === "ok") {
      // 送信中に書き足していたら、その内容は残す
      setText((t) => (t.trim() === body ? "" : t));
      setSend("idle");
    } else if (result.kind === "rejected") {
      setRejected(result.category);
      setSend("idle");
    } else if (result.kind === "failed") {
      setSend("failed");
    } else {
      setSend("idle");
    }
  };

  const messages = (
    <>
      {send === "failed" && (
        <p role="alert" class="flex items-center gap-2 text-sm text-danger">
          送信できませんでした。書いた内容は残っています。
        </p>
      )}
      {rejected !== undefined && (
        <div>
          <StateMessage tone="error">{rejectedText(rejected)}</StateMessage>
        </div>
      )}
    </>
  );
  const field = (
    <TextField
      id={p.inputId}
      label={p.variant === "reply" ? "返信" : "コメント"}
      hideLabel
      placeholder={p.placeholder}
      value={text}
      max={MAX}
      count={count}
      error={tooLong ? `コメントは${MAX.toLocaleString("ja-JP")}字以内にしてください（あと${count - MAX}字減らす）` : undefined}
      onInput={(v) => {
        setText(v);
        if (send === "failed") setSend("idle");
      }}
    />
  );
  const sendLabel = send === "failed" ? "再試行" : "送信";

  if (p.variant === "reply") {
    return (
      <div data-ui="SCR-3/reply" class="mt-2 flex flex-col gap-2">
        {messages}
        {field}
        <div class="flex justify-end gap-2">
          {/* 送信中は閉じない（失敗したときに入力を保てなくなるため） */}
          <Button variant="text" size="sm" disabled={send === "sending"} onClick={p.onCancel}>
            やめる
          </Button>
          <Button size="sm" disabled={!canSend} busy={send === "sending"} onClick={() => void submit()}>
            {sendLabel}
          </Button>
        </div>
      </div>
    );
  }
  return (
    <section
      data-ui="SCR-3/composer"
      class="fixed inset-x-0 bottom-0 z-(--z-sticky) border-t border-line-soft bg-surface-raised px-4 pt-2 pb-4 shadow-raised lg:static lg:mt-6 lg:rounded-md lg:border lg:shadow-none"
    >
      <div class="mx-auto flex max-w-feed flex-col gap-2">
        {messages}
        <div class="flex items-start gap-2">
          <div class="min-w-0 flex-1">{field}</div>
          <div class="shrink-0">
            <Button disabled={!canSend} busy={send === "sending"} onClick={() => void submit()}>
              {sendLabel}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
