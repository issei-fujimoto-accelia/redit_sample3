// 投稿の作成（SCR-4）の下書きと投稿先

export type Draft = { communityId: string | null; title: string; body: string };
type Storage = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void };

const KEY = "board:draft";

/**
 * 下書き（UI-20：閉じても失わない）。この端末のブラウザだけに保つ。
 * タイトルと本文が空なら保存しない。保存先が使えないとき（プライベートの閲覧など）は何もしない
 */
export const createDraftStore = (storage: Storage) => ({
  load(): Draft | null {
    try {
      const raw = storage.getItem(KEY);
      if (!raw) return null;
      const d = JSON.parse(raw) as Partial<Draft>;
      if (typeof d.title !== "string" || typeof d.body !== "string") return null;
      return { communityId: typeof d.communityId === "string" ? d.communityId : null, title: d.title, body: d.body };
    } catch {
      return null;
    }
  },
  save(d: Draft) {
    try {
      if (!d.title.trim() && !d.body.trim()) storage.removeItem(KEY);
      else storage.setItem(KEY, JSON.stringify(d));
    } catch {
      // 保存できなくても入力は続けられる
    }
  },
  clear() {
    try {
      storage.removeItem(KEY);
    } catch {
      // 何もしない
    }
  },
});

/** 投稿先の並び（FR-P-2）。参加中を先頭に、続けて残りを API の順に並べる */
export const orderCommunities = <T extends { id: string }>(joined: T[], all: T[]): T[] => {
  const seen = new Set(joined.map((c) => c.id));
  return [...joined, ...all.filter((c) => !seen.has(c.id))];
};
