// モデレーションの分類（llama-guard の S1〜S14）を、拒否の理由の文言にする（FR-M-5、UI-43）
// 責めない言い方にする。対応のない分類は null（括弧ごと出さない。SCR-3.md、SCR-4.md の文言）
const LABELS: Record<string, string> = {
  S1: "暴力に関わる表現",
  S2: "違法な行為に関わる表現",
  S3: "性的な加害に関わる表現",
  S4: "子どもに関わる不適切な表現",
  S5: "人を傷つけるおそれのある記述",
  S6: "専門的な助言に当たる内容",
  S7: "個人の情報",
  S8: "権利に関わる内容",
  S9: "危険な物に関わる表現",
  S10: "攻撃的な表現",
  S11: "自分を傷つけることに関わる表現",
  S12: "性的な表現",
  S13: "選挙に関わる不確かな内容",
  S14: "悪用のおそれがある内容",
};

export const moderationLabel = (category: string | undefined | null) => (category ? (LABELS[category] ?? null) : null);

/** 422 moderation_rejected の応答から分類を取り出す（API_SPEC：details の先頭） */
export const rejectedCategory = (body: unknown): string | null => {
  const details = (body as { error?: { details?: { category?: string }[] } })?.error?.details;
  return details?.find((d) => d.category)?.category ?? null;
};
