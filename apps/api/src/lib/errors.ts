// エラーの形（API_SPEC 1.2節）
import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";

export type ErrorCode =
  | "validation_error"
  | "invalid_parent"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "name_taken"
  | "moderation_rejected"
  | "internal_error";

export type ErrorBody = {
  error: { code: ErrorCode; message: string; details?: { field: string }[] };
};

export const apiError = (
  c: Context,
  status: ContentfulStatusCode,
  code: ErrorCode,
  message: string,
  details?: { field: string }[],
) => c.json<ErrorBody>({ error: { code, message, ...(details ? { details } : {}) } }, status);
