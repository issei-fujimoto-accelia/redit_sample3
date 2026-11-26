// AI の機能名とメタデータの型、文字数の上限を置く（ARCHITECTURE 3節）。
// api の型（AppType）は、web が @board/api の型の宣言から直接使う（api と shared の循環を避ける）

/** AI の機能名（ARCHITECTURE 7.1節） */
export const AI_FEATURES = ["moderation", "title", "summary", "ai_comment"] as const;
export type AiFeature = (typeof AI_FEATURES)[number];

/** ゲートウェイのログに付けるメタデータ（ARCHITECTURE 7.2節）。5件まで。メールアドレスを入れない */
export type AiMetadata = {
  feature: AiFeature;
  stage: "local" | "deployed";
  /** 対象の投稿かコメントの ID */
  ref: string;
  /** デプロイしたコミットの短い ID */
  version: string;
};

/** 文字数を数える。前後の空白を除き、Unicode の文字（コードポイント）で数える（DATA_DESIGN 3節） */
export const charCount = (text: string) => [...text.trim()].length;

/**
 * 文字数の上限（DATA_DESIGN 3節、NFR-14）。数え方は charCount。
 * web と api で共有する。
 */
export const LIMITS = {
  communityName: { min: 1, max: 30 },
  communityDescription: { min: 0, max: 200 },
  postTitle: { min: 1, max: 300 },
  postBody: { min: 0, max: 5000 },
  commentBody: { min: 1, max: 2000 },
} as const;
