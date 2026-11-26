// 結果を待たずに表示を変え、失敗したら戻してトーストで知らせる（UI-18）
import { showToast } from "./toast";

export const optimistic = async <T>(opts: {
  apply: () => void;
  rollback: () => void;
  request: () => Promise<Response>;
  failMessage: string;
  onSuccess?: (res: Response) => void | Promise<void>;
}) => {
  opts.apply();
  let res: Response;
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
