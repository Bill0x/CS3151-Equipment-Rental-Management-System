import { isRedirectError } from "next/dist/client/components/redirect-error";
import { AppError, type ErrorCode } from "@/domain/errors";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getLocale } from "@/lib/i18n/locale";

export type ActionState = {
  ok: false;
  message: string;
  fieldErrors?: Record<string, string>;
} | null;

export async function fail(error: unknown): Promise<ActionState> {
  const dict = getDictionary(await getLocale());
  if (isRedirectError(error)) throw error;
  if (error instanceof AppError) {
    return fieldState(dict, error.code, error.field);
  }
  console.error(error);
  return { ok: false, message: dict.errors.UNEXPECTED };
}

function fieldState(dict: Dictionary, code: ErrorCode, field?: string): ActionState {
  const message = dict.errors[code] ?? dict.errors.UNEXPECTED;
  if (!field) return { ok: false, message };
  return { ok: false, message, fieldErrors: { [field]: message } };
}
