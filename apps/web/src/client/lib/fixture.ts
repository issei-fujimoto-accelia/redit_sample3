// 固定データの状態（screens/SCR-N.md の「状態」）。?state=<名前> のときは API を呼ばず固定データで描く
// 照合（ui_diff.py）は default を ?state=default、ほかを ?state=default&state=<名前> で開くため、最後の値を使う
export const fixtureState = (): string | null => new URLSearchParams(location.search).getAll("state").at(-1) ?? null;
