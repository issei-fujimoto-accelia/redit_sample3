import { beforeEach, describe, expect, it } from "vitest";
import { call, resetDb, TARO, withEnv } from "./api";
import { makeFakeAi, textReply } from "./fake-ai";

const suggest = (body: unknown, testEnv?: Cloudflare.Env) =>
  call("POST", "/api/title-suggestions", TARO, body, testEnv);

beforeEach(resetDb);

describe("タイトル提案", () => {
  it("FR-T-1: 本文からタイトルの案を返す。本文を title 機能で AI に渡す", async () => {
    const fake = makeFakeAi({ fallback: textReply("作り置きは何日もつ？") });
    const res = await suggest({ body: "日曜に作り置きをしています" }, withEnv({ AI: fake.ai }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ title: "作り置きは何日もつ？" });
    expect(fake.calls).toHaveLength(1);
    expect(fake.calls[0].options?.gateway?.metadata).toMatchObject({ feature: "title" });
    expect(JSON.stringify(fake.calls[0].inputs)).toContain("日曜に作り置きをしています");
  });

  it("FR-T-1: 案は1行にし、前後の引用符と空白を除き、300字に収める", async () => {
    const long = "あ".repeat(400);
    const cases: [string, string][] = [
      ["「箱が好きな猫」\n説明の行", "箱が好きな猫"],
      ['  "Title"  ', "Title"],
      [`\n\n${long}`, "あ".repeat(300)],
    ];
    for (const [reply, expected] of cases) {
      const fake = makeFakeAi({ fallback: textReply(reply) });
      const res = await suggest({ body: "本文" }, withEnv({ AI: fake.ai }));
      expect(await res.json()).toEqual({ title: expected });
    }
  });

  it("FR-T-1: AI が失敗したとき、または案が空のときは title を null にする", async () => {
    for (const fake of [makeFakeAi({ fallback: new Error("boom") }), makeFakeAi({ fallback: textReply(" 「」 ") })]) {
      const res = await suggest({ body: "本文" }, withEnv({ AI: fake.ai }));
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ title: null });
    }
  });

  it("FR-T-3: 本文が空のときは 400 validation_error を返し、AI を呼ばない", async () => {
    const fake = makeFakeAi({ fallback: textReply("x") });
    for (const body of [{ body: "" }, { body: "   " }, {}]) {
      const res = await suggest(body, withEnv({ AI: fake.ai }));
      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({ error: { code: "validation_error" } });
    }
    expect(fake.calls).toHaveLength(0);
  });
});
