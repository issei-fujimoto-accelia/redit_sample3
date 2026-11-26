// 画面のパス（screens/SCR-N.md の「実装ルート」）
export const paths = {
  home: "/", // SCR-1
  // コミュニティは id で表す（API が id で引くため。名前は表示だけに使う）
  community: (id: string) => `/c/${encodeURIComponent(id)}`, // SCR-2
  post: (communityId: string, id: string) => `/c/${encodeURIComponent(communityId)}/p/${encodeURIComponent(id)}`, // SCR-3
  submit: "/submit", // SCR-4
  /** コミュニティを選んだ状態で投稿の作成を開く（SCR-4 の prefilled） */
  submitTo: (communityId: string) => `/submit?community=${encodeURIComponent(communityId)}`,
  explore: "/communities", // SCR-5
  createCommunity: "/communities/new", // SCR-6
} as const;
