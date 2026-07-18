/** Client-safe error vocabulary shared by the interpret API and the UI. */
export const INTERPRET_ERROR_CODES = [
  "no_key",
  "invalid_key",
  "access_denied",
  "quota",
  "rate_limited",
  "overloaded",
  "model_unavailable",
  "timeout",
  "incomplete",
  "session",
  "invalid_input",
  "network",
  "unknown",
] as const;

export type InterpretErrorCode = (typeof INTERPRET_ERROR_CODES)[number];

export type InterpretFailure = {
  ok: false;
  error: string;
  code?: InterpretErrorCode;
  /** Raw provider message. Only sent outside production. */
  detail?: string;
};
