// 日時の扱い（DATA_DESIGN 2節：UNIX 時刻のミリ秒。API_SPEC 1節：ISO 8601）
const JST_OFFSET = 9 * 3600_000;
const DAY = 86400_000;

export const iso = (ms: number) => new Date(ms).toISOString();

/** 日本時間の当日0時（FR-C-9） */
export const jstTodayStart = (now: number) => now - ((now + JST_OFFSET) % DAY);
