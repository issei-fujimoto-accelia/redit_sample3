// 投稿の作成（SCR-4）の下書きと投稿先の並び（U）
import { describe, expect, it } from "vitest";
import { createDraftStore, orderCommunities } from "../src/client/lib/submit";

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};

describe("下書き（UI-20）", () => {
  it("保存したものを読み出せる", () => {
    const store = createDraftStore(memory());
    store.save({ communityId: "c1", title: "題", body: "本文" });
    expect(store.load()).toEqual({ communityId: "c1", title: "題", body: "本文" });
  });
  it("タイトルと本文が空なら保存せず、前の下書きを消す", () => {
    const store = createDraftStore(memory());
    store.save({ communityId: "c1", title: "題", body: "" });
    store.save({ communityId: "c1", title: " ", body: "" });
    expect(store.load()).toBeNull();
  });
  it("消せる", () => {
    const store = createDraftStore(memory());
    store.save({ communityId: null, title: "題", body: "" });
    store.clear();
    expect(store.load()).toBeNull();
  });
  it("壊れた値や、保存先が使えないときは null", () => {
    const broken = memory();
    broken.setItem("board:draft", "{");
    expect(createDraftStore(broken).load()).toBeNull();
    const failing = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); }, removeItem: () => {} };
    const store = createDraftStore(failing);
    expect(() => store.save({ communityId: null, title: "題", body: "" })).not.toThrow();
    expect(store.load()).toBeNull();
  });
});

describe("投稿先の並び（FR-P-2）", () => {
  it("参加中を先頭に、続けて残りを API の順に、重ねずに並べる", () => {
    const joined = [{ id: "b", name: "B" }];
    const all = [{ id: "a", name: "A" }, { id: "b", name: "B" }, { id: "c", name: "C" }];
    expect(orderCommunities(joined, all).map((c) => c.id)).toEqual(["b", "a", "c"]);
  });
});
