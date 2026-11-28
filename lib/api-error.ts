/**
 * Extract an error message from a caught value without assuming it is an Error.
 * Mirrors the previous `error.message || fallback` behavior for thrown objects.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.length > 0) {
      return message;
    }
  }
  return fallback;
}
