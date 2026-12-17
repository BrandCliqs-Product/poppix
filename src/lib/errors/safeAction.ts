import { toFriendlyError } from "./errorMap";

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export async function safeAction<T>(
  fn: () => Promise<ActionResult<T>>,
  fallbackMessage = "Something went wrong. Please try again."
): Promise<ActionResult<T>> {
  try {
    return await fn();
  } catch (err) {
    console.error("[Poppix Action Error]:", err);
    return {
      ok: false,
      message: toFriendlyError(err, fallbackMessage),
    };
  }
}

export function okResult<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function failResult(
  message: string,
  fieldErrors?: Record<string, string>
): ActionResult<never> {
  return { ok: false, message, fieldErrors };
}
