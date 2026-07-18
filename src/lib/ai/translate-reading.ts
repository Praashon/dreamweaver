import type { DreamInterpretation } from "@/lib/types";
import type { AiProvider } from "@/lib/types";
import type { Locale } from "@/lib/i18n/config";
import { translate } from "@/lib/i18n/translate";
import { CLIENTS, InterpretationError } from "./generate";
import { ProviderError } from "./http";
import {
  getCandidateModels,
  markModelHealthy,
  markModelUnavailable,
} from "./openrouter-models";
import { PROVIDER_META } from "./provider-meta";
import { withDeadline } from "./deadline";

/** Only the words. Numbers, enums, emoji, Sanskrit and sources never leave the server. */
type Words = {
  title: string;
  summary: string;
  reading: string[];
  subconsciousMessage: string;
  moodLabel: string;
  emotionLabels: string[];
  symbols: { name: string; meaning: string }[];
  cosmicAdvice: string;
  shlokas: { meaning: string; relevance: string }[];
  shastraRefs: { tradition: string; teaching: string; relevance: string }[];
  scriptureNote: string;
};

function extractWords(r: DreamInterpretation): Words {
  return {
    title: r.title,
    summary: r.summary,
    reading: r.reading,
    subconsciousMessage: r.subconsciousMessage,
    moodLabel: r.mood.label,
    emotionLabels: r.emotions.map((e) => e.label),
    symbols: r.symbols.map((s) => ({ name: s.name, meaning: s.meaning })),
    cosmicAdvice: r.cosmicAdvice,
    shlokas: (r.shlokas ?? []).map((s) => ({
      meaning: s.meaning,
      relevance: s.relevance,
    })),
    shastraRefs: (r.shastraRefs ?? []).map((s) => ({
      tradition: s.tradition,
      teaching: s.teaching,
      relevance: s.relevance,
    })),
    scriptureNote: r.scriptureNote ?? "",
  };
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

const text = (v: unknown, fallback: string) =>
  typeof v === "string" && v.trim() ? v.trim() : fallback;

function list(v: unknown, length: number, what: string): unknown[] {
  if (!Array.isArray(v) || v.length !== length)
    throw new Error(`Translation changed the number of ${what}`);
  return v;
}

/** Lay translated words back over the original so nothing structural can drift. */
export function mergeWords(
  original: DreamInterpretation,
  raw: unknown,
): DreamInterpretation {
  if (!isObj(raw)) throw new Error("Translation was not an object");
  const reading = list(raw.reading, original.reading.length, "paragraphs");
  const emotions = list(raw.emotionLabels, original.emotions.length, "feelings");
  const symbols = list(raw.symbols, original.symbols.length, "symbols");
  const shlokas = list(raw.shlokas, original.shlokas?.length ?? 0, "shlokas");
  const refs = list(
    raw.shastraRefs,
    original.shastraRefs?.length ?? 0,
    "references",
  );
  const mood = text(raw.moodLabel, original.mood.label);

  return {
    ...original,
    title: text(raw.title, original.title),
    summary: text(raw.summary, original.summary),
    reading: original.reading.map((p, i) => text(reading[i], p)),
    subconsciousMessage: text(
      raw.subconsciousMessage,
      original.subconsciousMessage,
    ),
    mood: { ...original.mood, label: mood },
    emotions: original.emotions.map((e, i) => ({
      ...e,
      label: text(emotions[i], e.label),
    })),
    symbols: original.symbols.map((s, i) => {
      const t = isObj(symbols[i]) ? symbols[i] : {};
      return {
        ...s,
        name: text(t.name, s.name),
        meaning: text(t.meaning, s.meaning),
      };
    }),
    cosmicAdvice: text(raw.cosmicAdvice, original.cosmicAdvice),
    shlokas: original.shlokas?.map((s, i) => {
      const t = isObj(shlokas[i]) ? shlokas[i] : {};
      return {
        ...s,
        meaning: text(t.meaning, s.meaning),
        relevance: text(t.relevance, s.relevance),
      };
    }),
    shastraRefs: original.shastraRefs?.map((s, i) => {
      const t = isObj(refs[i]) ? refs[i] : {};
      return {
        ...s,
        tradition: text(t.tradition, s.tradition),
        teaching: text(t.teaching, s.teaching),
        relevance: text(t.relevance, s.relevance),
      };
    }),
    scriptureNote: original.scriptureNote
      ? text(raw.scriptureNote, original.scriptureNote)
      : undefined,
  };
}

const TARGET_RULES: Record<Locale, string> = {
  ne: `Translate into simple, natural Nepali (नेपाली) in Devanagari script. Use everyday words a 13-year-old in Nepal knows. End sentences with "।". Never romanize. Emotion and mood labels are one short Nepali word.`,
  en: `Translate into plain, simple English that a 13-year-old understands. Emotion and mood labels are one short word.`,
};

export function translationPrompts(target: Locale, words: Words) {
  const system = `You translate a dream reading for a calm, kind dream-interpretation app.

${TARGET_RULES[target]}

Rules:
- Input is one JSON object. Return one JSON object with exactly the same keys and exactly the same number of items in every array. Translate every string value.
- Keep the meaning, tone and gentleness. Do not add, drop, shorten or explain anything.
- Names of texts and deities (Rig Veda, Agni Purana, Nirnaya Sindhu, Shiva) keep their usual spelling in the target language's script or common form.
- No markdown, no em dashes, no emoji. Return JSON only.`;
  const user = JSON.stringify(words);
  return { system, user };
}

export type TranslateOptions = {
  apiKey: string;
  provider: AiProvider;
  model?: string;
  reading: DreamInterpretation;
  target: Locale;
  signal?: AbortSignal;
};

export async function translateReading(
  opts: TranslateOptions,
): Promise<{ interpretation: DreamInterpretation; model: string }> {
  const meta = PROVIDER_META[opts.provider];
  const requested = opts.model || meta.defaultModel;
  const ladder =
    opts.provider === "openrouter"
      ? (await getCandidateModels(requested)).candidates
      : [{ id: requested, supportsJson: true }];
  opts.signal?.throwIfAborted();
  if (!ladder.length)
    throw new InterpretationError(
      translate(opts.target, "err.noFreeModels"),
      503,
      "overloaded",
    );

  const { system, user } = translationPrompts(
    opts.target,
    extractWords(opts.reading),
  );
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
            maxTokens: opts.reading.shlokas ? 4000 : 3000,
            temperature: 0.2,
            jsonMode: candidate.supportsJson,
            signal,
          }),
        opts.provider === "openrouter" ? 25_000 : 45_000,
        opts.signal,
      );
      const interpretation = mergeWords(opts.reading, response.output);
      markModelHealthy(candidate.id);
      return { interpretation, model: response.model };
    } catch (error) {
      opts.signal?.throwIfAborted();
      lastError = error;
      console.error(`[ai] translate ${opts.provider}/${candidate.id} failed:`, error);
      if (error instanceof ProviderError && !error.retryable) {
        throw new InterpretationError(
          error.status === 401
            ? translate(opts.target, "err.invalidKey", { provider: meta.label })
            : error.status === 402
              ? translate(opts.target, "err.quota", { provider: meta.label })
              : translate(opts.target, "err.denied", { provider: meta.label }),
          error.status,
          "access_denied",
          error.message,
        );
      }
      if (
        opts.provider === "openrouter" &&
        ((error instanceof Error && error.name === "TimeoutError") ||
          (error instanceof ProviderError &&
            (error.status >= 500 || error.status === 404)))
      )
        markModelUnavailable(candidate.id);
    }
  }
  throw new InterpretationError(
    translate(opts.target, "reveal.translateFail"),
    503,
    "incomplete",
    lastError instanceof Error ? lastError.message : undefined,
  );
}
