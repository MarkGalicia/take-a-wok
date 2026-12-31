import type { ZodError } from "zod";

export type ActionResult<T = undefined> =
  | {
      success: true;
      data?: T;
    }
  | {
      success: false;
      error: string;
      fieldErrors?: Record<string, string[]>;
    };

export function actionSuccess<T = undefined>(data?: T): ActionResult<T> {
  return data === undefined ? { success: true } : { success: true, data };
}

export function actionError<T = undefined>(
  error: string,
  fieldErrors?: Record<string, string[]>
): ActionResult<T> {
  return fieldErrors ? { success: false, error, fieldErrors } : { success: false, error };
}

export function zodFieldErrors(error: ZodError): Record<string, string[]> {
  const flattened = error.flatten().fieldErrors;
  const result: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(flattened)) {
    if (messages && messages.length > 0) {
      result[key] = messages;
    }
  }
  return result;
}
