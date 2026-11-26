// 固定データの状態（screens/SCR-N.md の「状態」）。?state=<名前> のときは API を呼ばず固定データで描く
export const fixtureState = (): string | null => new URLSearchParams(location.search).get("state");
