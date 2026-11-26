// 結果を待たずに表示を変え、失敗したら戻してトーストで知らせる（UI-18）
import { showToast } from "./toast";

export const optimistic = async <R extends { ok: boolean; status: number }>(opts: {
  apply: () => void;
  rollback: () => void;
  request: () => Promise<R>;
  failMessage: string;
  onSuccess?: (res: R) => void | Promise<void>;
}) => {
  opts.apply();
  let res: R;
  try {
    res = await opts.request();
    if (!res.ok) throw new Error(String(res.status));
  } catch {
    opts.rollback();
    showToast(opts.failMessage);
    return;
  }
  // 成功の後の処理の失敗は、サーバーの状態と合わなくなるので戻さない
  try {
    await opts.onSuccess?.(res);
  } catch (err) {
    console.error(err);
  }
};
