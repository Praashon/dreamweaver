import type { AiProvider, DreamLens, DreamInterpretation } from "@/lib/types";
import {
  geminiClient,
  groqClient,
  isModelFailure,
  openrouterClient,
  ProviderError,
  type ProviderClient,
} from "./http";
import {
  buildHinduUserPrompt,
  buildUserPrompt,
  coerceInterpretation,
  HINDU_SYSTEM_PROMPT,
  languageDirective,
  languageReminder,
  SYSTEM_PROMPT,
} from "./prompt";
import {
  getCandidateModels,
  markModelHealthy,
  markModelUnavailable,
} from "./openrouter-models";
import { PROVIDER_META } from "./provider-meta";
import { withDeadline } from "./deadline";
import type { InterpretErrorCode } from "./errors";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { translate } from "@/lib/i18n/translate";

export const CLIENTS: Record<AiProvider, ProviderClient> = {
  gemini: geminiClient,
  groq: groqClient,
  openrouter: openrouterClient,
};

const GEMINI_FALLBACK = "gemini-3.5-flash-lite";

/** The models to try in order, starting with the requested one when it is usable. */
export async function modelLadder(
  provider: AiProvider,
  requested: string,
): Promise<{ id: string; supportsJson: boolean }[]> {
  if (provider === "openrouter")
    return (await getCandidateModels(requested)).candidates;
  const ladder = [{ id: requested, supportsJson: true }];
  if (provider === "gemini" && requested !== GEMINI_FALLBACK)
    ladder.push({ id: GEMINI_FALLBACK, supportsJson: true });
  return ladder;
}

/** Another Gemini model only helps when this one is down, slow or retired. */
export function canTryNextModel(provider: AiProvider, error: unknown): boolean {
  if (provider !== "gemini") return true;
  const rateLimited = error instanceof ProviderError && error.status === 429;
  return isModelFailure(error) && !rateLimited;
}

export class InterpretationError extends Error {
  constructor(
    message: string,
    readonly status = 500,
    readonly code: InterpretErrorCode = "unknown",
    readonly detail?: string,
  ) {
    super(message);
    this.name = "InterpretationError";
  }
}

export type GenerationOptions = {
  apiKey: string;
  description: string;
  provider: AiProvider;
  model?: string;
  lens: DreamLens;
  /** Language of the reading and of any error text. Defaults to English. */
  locale?: Locale;
  signal?: AbortSignal;
};

export type Generation = {
  interpretation: DreamInterpretation;
  model: string;
  /** Keep the automatic router selected when it chose a concrete model. */
  preferenceModel: string;
  failoverNotice: string | null;
};

export async function generateInterpretation(
  opts: GenerationOptions,
): Promise<Generation> {
  const meta = PROVIDER_META[opts.provider];
  const locale = opts.locale ?? DEFAULT_LOCALE;
  const requested = opts.model || meta.defaultModel;
  const ladder = await modelLadder(opts.provider, requested);
  opts.signal?.throwIfAborted();
  if (!ladder.length)
    throw new InterpretationError(
      translate(locale, "err.noFreeModels"),
      503,
      "overloaded",
    );

  const system =
    (opts.lens === "hindu" ? HINDU_SYSTEM_PROMPT : SYSTEM_PROMPT) +
    languageDirective(locale);
  const user =
    (opts.lens === "hindu"
      ? buildHinduUserPrompt(opts.description)
      : buildUserPrompt(opts.description)) + languageReminder(locale);
  let lastError: unknown;
  for (const candidate of ladder) {
    opts.signal?.throwIfAborted();
    try {
      const response = await withDeadline(
        (signal) =>
          CLIENTS[opts.provider]({
            apiKey: opts.apiKey,
            model: candidate.id,
            system,
            user,
            maxTokens: opts.lens === "hindu" ? 3200 : 2200,
            temperature: 0.7,
            jsonMode: candidate.supportsJson,
            signal,
          }),
        opts.provider === "openrouter"
          ? 20_000
          : // Leave the fallback enough of the route's 75s.
            candidate !== ladder.at(-1)
            ? 25_000
            : 45_000,
        opts.signal,
      );
      opts.signal?.throwIfAborted();
      const interpretation = coerceInterpretation(response.output, opts.lens, locale);
      markModelHealthy(candidate.id);
      const switched = candidate.id !== requested;
      return {
        interpretation,
        model: response.model,
        preferenceModel: candidate.id,
        failoverNotice: switched
          ? translate(locale, "err.failover", { model: response.model })
          : null,
      };
    } catch (error) {
      opts.signal?.throwIfAborted();
      lastError = error;
      console.error(`[ai] ${opts.provider}/${candidate.id} failed:`, error);
      if (error instanceof ProviderError && !error.retryable) {
        throw new InterpretationError(
          error.status === 401
            ? translate(locale, "err.invalidKey", { provider: meta.label })
            : error.status === 402
              ? translate(locale, "err.quota", { provider: meta.label })
              : translate(locale, "err.denied", { provider: meta.label }),
          error.status,
          error.status === 401
            ? "invalid_key"
            : error.status === 402
              ? "quota"
              : "access_denied",
          error.message,
        );
      }
      if (opts.provider === "openrouter" && isModelFailure(error))
        markModelUnavailable(candidate.id);
      if (!canTryNextModel(opts.provider, error)) break;
      // Invalid JSON, missing fields, unavailable and rate-limited models can fall back.
    }
  }
  const code = classifyFailure(lastError, opts.provider);
  const detail = lastError instanceof Error ? lastError.message : undefined;
  if (code === "invalid_key")
    throw new InterpretationError(
      translate(locale, "err.invalidKey", { provider: meta.label }),
      401,
      code,
      detail,
    );
  const reason =
    code === "timeout"
      ? translate(locale, "err.reason.timeout")
      : code === "rate_limited"
        ? translate(locale, "err.reason.rateLimited")
        : code === "model_unavailable"
          ? translate(locale, "err.reason.modelUnavailable")
          : code === "overloaded"
            ? translate(locale, "err.reason.overloaded")
            : translate(locale, "err.reason.incomplete");
  throw new InterpretationError(
    translate(locale, "err.tryLater", { reason }),
    503,
    code,
    detail,
  );
}

/** Map the last provider failure to a code the UI can explain. */
function classifyFailure(
  error: unknown,
  provider: AiProvider,
): InterpretErrorCode {
  if (error instanceof Error && error.name === "TimeoutError") return "timeout";
  if (error instanceof ProviderError) {
    // Any other OpenRouter 429 is short-lived congestion, not a used-up quota.
    if (error.status === 429)
      return provider === "openrouter" && !error.dailyCap
        ? "overloaded"
        : "rate_limited";
    if (error.status === 404) return "model_unavailable";
    if (error.status >= 500) return "overloaded";
    // Gemini reports a bad key as HTTP 400 rather than 401.
    if (error.status === 400 && /api key not valid|api_key_invalid/i.test(error.message))
      return "invalid_key";
  }
  return "incomplete";
}
