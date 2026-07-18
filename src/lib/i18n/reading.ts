import type { DreamInterpretation } from "@/lib/types";
import type { Locale } from "./config";

/** Cached translations of a saved reading, keyed by target language. */
export type ReadingTranslations = Partial<Record<Locale, DreamInterpretation>>;

const DEVANAGARI = /[ऀ-ॿ]/g;
const LATIN = /[A-Za-z]/g;

/**
 * Which language a stored reading is written in. Rows saved before
 * translations existed carry no language column, so read it off the prose.
 * Shlokas are Sanskrit in every reading and are left out on purpose.
 */
export function detectReadingLocale(reading: DreamInterpretation): Locale {
  const prose = [reading.title, reading.summary, ...reading.reading].join(" ");
  const devanagari = prose.match(DEVANAGARI)?.length ?? 0;
  const latin = prose.match(LATIN)?.length ?? 0;
  return devanagari > latin ? "ne" : "en";
}

export type ReadingView = {
  interpretation: DreamInterpretation;
  /** False while the reading is still in a different language than `locale`. */
  translated: boolean;
};

/** The best version of a saved reading to show in `locale`. */
export function readingFor(
  locale: Locale,
  original: DreamInterpretation,
  translations: ReadingTranslations | null | undefined,
): ReadingView {
  if (detectReadingLocale(original) === locale) {
    return { interpretation: original, translated: true };
  }
  const cached = translations?.[locale];
  if (cached) return { interpretation: cached, translated: true };
  return { interpretation: original, translated: false };
}

/**
 * The saved title is either what the dreamer typed (kept as written) or the
 * reading's own title, which should follow the reading into the new language.
 */
export function titleFor(
  savedTitle: string,
  original: DreamInterpretation,
  shown: DreamInterpretation,
): string {
  return savedTitle === original.title ? shown.title : savedTitle;
}
