// 投票（FR-V-1、FR-V-3、FR-V-4）。結果を待たずに表示を変えるための計算（UI-18）
import type { VoteValue } from "../components/Vote";

export type MyVote = 1 | -1 | 0;
export type Voted = { score: number; myVote: MyVote };

/** API_SPEC の POST /api/votes の表と同じ結果を返す */
export const applyVote = (cur: Voted, value: 1 | -1): Voted => {
  const myVote: MyVote = cur.myVote === value ? 0 : value;
  return { score: cur.score - cur.myVote + myVote, myVote };
};

export const toVoteValue = (v: MyVote): VoteValue => (v === 1 ? "up" : v === -1 ? "down" : "none");

export const VOTE_FAILED = "投票できませんでした。もう一度お試しください。";
