// 入力の検証（API_SPEC 1.1節、1.2節）。zod の失敗を validation_error の形で返す。
import { charCount } from "@board/shared";
import { zValidator } from "@hono/zod-validator";
import type { ValidationTargets } from "hono";
import { z } from "zod";
import { apiError } from "./errors";

export const validate = <T extends z.ZodType, K extends keyof ValidationTargets>(target: K, schema: T) =>
  zValidator(target, schema, (result, c) => {
    if (!result.success) {
      const issues = result.error.issues;
      const details = issues.map((i) => ({ field: String(i.path[0] ?? "") }));
      // 文字数の誤りは trimmed() の日本語の文を使う。ほかは zod の既定の文（英語）を出さない
      const first = issues[0];
      const message = first?.code === "custom" ? first.message : "入力が正しくありません";
      return apiError(c, 400, "validation_error", message, details);
    }
  });

/** 前後の空白を除いてから文字数を確かめる（DATA_DESIGN 3節、NFR-14） */
export const trimmed = (limit: { min: number; max: number }, label: string) =>
  z
    .string()
    .trim()
    .refine((s) => charCount(s) >= limit.min, `${label}を入力してください`)
    .refine((s) => charCount(s) <= limit.max, `${label}は${limit.max.toLocaleString("ja-JP")}字以内です`);

/** 一覧のページ（API_SPEC 1.3節） */
export const pageQuery = z.object({ page: z.coerce.number().int().min(1).default(1) });
export const PAGE_SIZE = 20;
