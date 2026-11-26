// 投票の楽観的な表示（U）。API_SPEC の POST /api/votes の表と同じ結果にする
import { describe, expect, it } from "vitest";
import { applyVote } from "../src/client/lib/vote";

describe("applyVote", () => {
  it("投票がないときはその向きで投票する（FR-V-1）", () => {
    expect(applyVote({ score: 10, myVote: 0 }, 1)).toEqual({ score: 11, myVote: 1 });
    expect(applyVote({ score: 10, myVote: 0 }, -1)).toEqual({ score: 9, myVote: -1 });
  });
  it("同じ向きは取り消す（FR-V-3）", () => {
    expect(applyVote({ score: 11, myVote: 1 }, 1)).toEqual({ score: 10, myVote: 0 });
    expect(applyVote({ score: 9, myVote: -1 }, -1)).toEqual({ score: 10, myVote: 0 });
  });
  it("逆の向きは切り替える（FR-V-4）", () => {
    expect(applyVote({ score: 11, myVote: 1 }, -1)).toEqual({ score: 9, myVote: -1 });
    expect(applyVote({ score: 9, myVote: -1 }, 1)).toEqual({ score: 11, myVote: 1 });
  });
});
