// 画面のパス（screens/SCR-N.md の「実装ルート」）
export const paths = {
  home: "/", // SCR-1
  community: (name: string) => `/c/${encodeURIComponent(name)}`, // SCR-2
  post: (community: string, id: string) => `/c/${encodeURIComponent(community)}/p/${encodeURIComponent(id)}`, // SCR-3
  submit: "/submit", // SCR-4
  explore: "/communities", // SCR-5
  createCommunity: "/communities/new", // SCR-6
} as const;
