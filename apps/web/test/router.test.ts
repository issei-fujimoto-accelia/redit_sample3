// パスから画面を決める（U）。screens/SCR-N.md の「実装ルート」
import { describe, expect, it } from "vitest";
import { matchRoute } from "../src/client/lib/router";

describe("matchRoute", () => {
  it("各画面のパス", () => {
    expect(matchRoute("/")).toEqual({ screen: "SCR-1" });
    expect(matchRoute("/c/seed-cats")).toEqual({ screen: "SCR-2", communityId: "seed-cats" });
    expect(matchRoute("/c/seed-cats/p/p1")).toEqual({ screen: "SCR-3", communityId: "seed-cats", id: "p1" });
    expect(matchRoute("/submit")).toEqual({ screen: "SCR-4" });
    expect(matchRoute("/communities")).toEqual({ screen: "SCR-5" });
    expect(matchRoute("/communities/new")).toEqual({ screen: "SCR-6" });
  });
  it("エンコードされた id を戻す", () => expect(matchRoute("/c/a%20b")).toEqual({ screen: "SCR-2", communityId: "a b" }));
  it("知らないパスと不正な % は見つからない", () => {
    expect(matchRoute("/c")).toEqual({ screen: "not-found" });
    expect(matchRoute("/x/y")).toEqual({ screen: "not-found" });
    expect(matchRoute("/c/%E0%A4%A")).toEqual({ screen: "not-found" });
  });
});
