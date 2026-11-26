// 一覧と詳細の表示に使う値の整形

/** 数の表示（CMP-2、CMP-3）。1万以上は「1.2万」のように4文字以内に丸める（切り捨て） */
export const compactCount = (n: number): string => {
  const sign = n < 0 ? "-" : "";
  const a = Math.abs(n);
  if (a < 10_000) return `${sign}${a.toLocaleString("ja-JP")}`;
  const man = a / 10_000;
  const shown = man >= 10 ? Math.floor(man) : Math.floor(man * 10) / 10;
  return `${sign}${shown}万`;
};

/** 経過時間（CMP-3、CMP-14）。30日以上は日付 */
export const relativeTime = (iso: string, now: Date = new Date()): string => {
  const then = new Date(iso);
  const min = Math.floor((now.getTime() - then.getTime()) / 60_000);
  if (min < 1) return "たった今";
  if (min < 60) return `${min}分前`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour}時間前`;
  const day = Math.floor(hour / 24);
  if (day < 30) return `${day}日前`;
  return `${then.getFullYear()}/${then.getMonth() + 1}/${then.getDate()}`;
};

/** 一覧に出す本文の冒頭。省略の見た目は CMP-3 の line-clamp が行う */
export const excerptOf = (body: string, max = 200) => body.replace(/\s+/g, " ").trim().slice(0, max);
