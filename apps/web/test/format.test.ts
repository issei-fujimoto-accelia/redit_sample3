// 一覧の表示に使う値の整形（U）。CMP-2、CMP-3 の「1.2万」と経過時間
import { describe, expect, it } from "vitest";
import { compactCount, excerptOf, relativeTime } from "../src/client/lib/format";

describe("compactCount", () => {
  it("1万未満はカンマ区切り", () => {
    expect(compactCount(0)).toBe("0");
    expect(compactCount(1024)).toBe("1,024");
    expect(compactCount(9999)).toBe("9,999");
  });
  it("1万以上は小数1桁の「万」。切り捨てる", () => {
    expect(compactCount(10000)).toBe("1万");
    expect(compactCount(12345)).toBe("1.2万");
    expect(compactCount(99999)).toBe("9.9万");
  });
  it("10万以上は4文字以内に収めるため整数の「万」", () => {
    expect(compactCount(100000)).toBe("10万");
    expect(compactCount(123456)).toBe("12万");
  });
  it("負の数も同じ規則", () => {
    expect(compactCount(-3)).toBe("-3");
    expect(compactCount(-12345)).toBe("-1.2万");
  });
});

describe("relativeTime", () => {
  const now = new Date("2026-11-26T12:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
  it("1分未満は「たった今」", () => expect(relativeTime(ago(30_000), now)).toBe("たった今"));
  it("分、時間、日", () => {
    expect(relativeTime(ago(3 * 60_000), now)).toBe("3分前");
    expect(relativeTime(ago(2 * 3_600_000), now)).toBe("2時間前");
    expect(relativeTime(ago(3 * 86_400_000), now)).toBe("3日前");
  });
  it("29日までは日数", () => expect(relativeTime(ago(29 * 86_400_000 + 1000), now)).toBe("29日前"));
  it("30日以上は日付", () => expect(relativeTime("2026-10-01T03:00:00Z", now)).toMatch(/^2026\/10\/\d+$/));
  it("未来の時刻は「たった今」", () => expect(relativeTime(ago(-60_000), now)).toBe("たった今"));
});

describe("excerptOf", () => {
  it("改行と連続する空白を1つの空白にまとめる", () => expect(excerptOf("一行目\n\n  二行目 ")).toBe("一行目 二行目"));
  it("長い本文は先頭だけ", () => expect(excerptOf("あ".repeat(300))).toHaveLength(200));
  it("空の本文は空", () => expect(excerptOf("")).toBe(""));
});
