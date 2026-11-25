// API の型（AppType）と、AI の機能名とメタデータの型を置く（ARCHITECTURE 3節）。
// AppType の再公開は 011 で行う。

/** AI の機能名（ARCHITECTURE 7.1節） */
export const AI_FEATURES = ["moderation", "title", "summary", "ai_comment"] as const;
export type AiFeature = (typeof AI_FEATURES)[number];
