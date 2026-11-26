// 楽観的な更新（UI-18）。失敗したら戻してトースト、成功の後の処理の失敗では戻さない（U）
import { describe, expect, it, vi } from "vitest";

const toasts: string[] = [];
vi.mock("../src/client/lib/toast", () => ({ showToast: (m: string) => toasts.push(m) }));
const { optimistic } = await import("../src/client/lib/optimistic");

const res = (ok: boolean) => ({ ok, status: ok ? 200 : 500 });

describe("optimistic", () => {
  it("成功したら戻さず、onSuccess を呼ぶ", async () => {
    const log: string[] = [];
    await optimistic({ apply: () => log.push("apply"), rollback: () => log.push("rollback"), request: async () => res(true), failMessage: "x", onSuccess: () => void log.push("success") });
    expect(log).toEqual(["apply", "success"]);
  });
  it("応答が失敗なら戻してトーストを出す", async () => {
    toasts.length = 0;
    const log: string[] = [];
    await optimistic({ apply: () => log.push("apply"), rollback: () => log.push("rollback"), request: async () => res(false), failMessage: "失敗" });
    expect(log).toEqual(["apply", "rollback"]);
    expect(toasts).toEqual(["失敗"]);
  });
  it("通信の例外でも戻す", async () => {
    const log: string[] = [];
    await optimistic({ apply: () => log.push("apply"), rollback: () => log.push("rollback"), request: () => Promise.reject(new Error("net")), failMessage: "失敗" });
    expect(log).toEqual(["apply", "rollback"]);
  });
  it("onSuccess の例外では戻さない", async () => {
    const log: string[] = [];
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    await optimistic({ apply: () => log.push("apply"), rollback: () => log.push("rollback"), request: async () => res(true), failMessage: "x", onSuccess: () => { throw new Error("boom"); } });
    expect(log).toEqual(["apply"]);
    err.mockRestore();
  });
});
