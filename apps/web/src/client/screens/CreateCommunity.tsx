// SCR-6 コミュニティの作成（FR-C-1、FR-C-2、FR-C-7、NFR-14）
import { charCount, LIMITS } from "@board/shared";
import { useRef, useState } from "hono/jsx/dom";
import { AppHeader } from "../components/AppHeader";
import { Button } from "../components/Button";
import { TextField } from "../components/TextField";
import { PageLayout } from "../layout";
import { api } from "../lib/api";
import { fixtureState } from "../lib/fixture";
import { invalidateMyCommunities } from "../lib/myCommunities";
import { navigate } from "../lib/router";
import { paths } from "../routes";

type Send = "idle" | "sending" | "failed";

const NAME = LIMITS.communityName;
const DESC = LIMITS.communityDescription;
const fmt = (n: number) => n.toLocaleString("ja-JP");
const TAKEN = "その名前は使われています。別の名前にしてください。";
const NAME_INPUT = "community-name";
/** 同じ名前かを、サーバーと同じく前後の空白を除き、英字の大文字と小文字を区別せずに比べる（DATA_DESIGN 3節） */
const sameName = (a: string, b: string) => {
  const norm = (s: string) => s.trim().replace(/[A-Z]/g, (c) => c.toLowerCase());
  return norm(a) === norm(b);
};

// 固定データ（モックの screens/SCR-6.html と同じ内容）
const F_NAME = "パンを焼く";
const F_DESC = "食パン、バゲット、ベーグル。焼いたパンと、うまくいかなかった話を。";
const fixtureInit = (state: string) => {
  switch (state) {
    case "ready":
    case "sending":
    case "send-failed":
      return { name: F_NAME, description: F_DESC };
    case "name-too-long":
      return { name: "週末に家でパンを焼く人たちが、失敗も成功も気軽に持ち寄って話せる場所", description: "", nameCount: 34 };
    case "description-too-long":
      return { name: F_NAME, description: "（とても長い説明）", descriptionCount: 214 };
    case "name-taken":
      return { name: "自炊のコツ", description: F_DESC, taken: true };
    default:
      return { name: "", description: "" };
  }
};

export const CreateCommunity = () => {
  const fixture = fixtureState();
  const init: { name: string; description: string; nameCount?: number; descriptionCount?: number; taken?: boolean } = fixture
    ? fixtureInit(fixture)
    : { name: "", description: "" };
  const [name, setName] = useState(init.name);
  const [description, setDescription] = useState(init.description);
  // 同じ名前があると言われた名前。名前を変えたら消す（FR-C-7）
  const [takenName, setTakenName] = useState<string | null>(init.taken ? init.name : null);
  const [send, setSend] = useState<Send>(fixture === "sending" ? "sending" : fixture === "send-failed" ? "failed" : "idle");
  const sending = useRef(false);

  const nameCount = init.nameCount ?? charCount(name);
  const descriptionCount = init.descriptionCount ?? charCount(description);
  const nameTooLong = nameCount > NAME.max;
  const descriptionTooLong = descriptionCount > DESC.max;
  const taken = takenName !== null && sameName(takenName, name);
  const canCreate = nameCount >= NAME.min && !nameTooLong && !descriptionTooLong && send !== "sending";

  // 作成（FR-C-1）。作った人は参加中になる（FR-C-2）。成功したら SCR-2 へ置き換えて移る
  const submit = async () => {
    if (!canCreate || sending.current) return;
    sending.current = true;
    setSend("sending");
    try {
      const res = fixture
        ? Response.error()
        : await api.api.communities.$post({ json: { name: name.trim(), description: description.trim() } });
      if (res.status === 409) {
        // 同じ名前がある（FR-C-7）。入力を保ち、名前の欄へ戻す（エラー文は aria-describedby で読まれる）
        setTakenName(name);
        setSend("idle");
        requestAnimationFrame(() => document.getElementById(NAME_INPUT)?.focus());
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const c = (await res.json()) as { id: string };
      invalidateMyCommunities();
      navigate(paths.community(c.id), { replace: true });
    } catch {
      setSend("failed");
    } finally {
      sending.current = false;
    }
  };

  return (
    <PageLayout
      screen="SCR-6"
      header={
        <AppHeader heading="コミュニティの作成" close={paths.explore}>
          <Button size="sm" disabled={!canCreate} busy={send === "sending"} onClick={() => void submit()}>
            {send === "failed" ? "再試行" : "作成する"}
          </Button>
        </AppHeader>
      }
      mainClass="mx-auto flex w-full max-w-feed flex-col gap-5 px-4 pt-4 pb-12"
    >
      {send === "failed" && (
        <p role="alert" class="rounded-md bg-surface-subtle px-4 py-3 text-base text-danger">
          作成できませんでした。書いた内容は残っています。
        </p>
      )}
      <div data-ui="SCR-6/name">
        <TextField
          id={NAME_INPUT}
          label="名前"
          placeholder="名前"
          value={name}
          max={NAME.max}
          count={nameCount}
          error={
            nameTooLong ? `名前は${fmt(NAME.max)}字以内にしてください（あと${fmt(nameCount - NAME.max)}字減らす）` : taken ? TAKEN : undefined
          }
          onInput={setName}
        />
      </div>
      <div data-ui="SCR-6/description">
        <TextField
          kind="textarea"
          label="説明（任意）"
          placeholder="説明（任意）"
          value={description}
          max={DESC.max}
          count={descriptionCount}
          error={descriptionTooLong ? `説明は${fmt(DESC.max)}字以内にしてください（あと${fmt(descriptionCount - DESC.max)}字減らす）` : undefined}
          onInput={setDescription}
        />
      </div>
    </PageLayout>
  );
};
