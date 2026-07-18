import type {
  DreamElement,
  DreamEmotion,
  DreamInterpretation,
  DreamLens,
  DreamLucidity,
  DreamTheme,
  Shloka,
  ShastraRef,
} from "@/lib/types";
import type { Locale } from "@/lib/i18n/config";
import { translate, type MessageKey } from "@/lib/i18n/translate";

const THEMES: DreamTheme[] = [
  "flight",
  "falling",
  "chase",
  "water",
  "transformation",
  "love",
  "loss",
  "mystery",
  "future",
  "nature",
  "lucidity",
];

const ELEMENTS: DreamElement[] = [
  "air",
  "water",
  "earth",
  "fire",
  "celestial",
  "shadow",
];

const LUCIDITY: DreamLucidity[] = ["low", "medium", "high"];

const ALLOWED_EMOJI = new Set([
  "😌",
  "😰",
  "😲",
  "😢",
  "😠",
  "😴",
  "🤔",
  "💪",
  "🥰",
  "🌙",
]);

const DEVANAGARI = /[\u0900-\u097F]/;

function clean(value: string): string {
  return value
    .replace(/[—–―]/g, ", ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/[*_#`~]/g, "")
    .trim();
}

function stripEmoji(value: string): string {
  return Array.from(value)
    .filter((ch) => !/\p{Extended_Pictographic}/u.test(ch) || ALLOWED_EMOJI.has(ch))
    .join("")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function sanitize(value: string): string {
  return stripEmoji(clean(value));
}

function clamp(n: unknown, fallback: number, max = 100): number {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.max(0, Math.min(max, Math.round(v)));
}

function str(v: unknown, fallback: string): string {
  return typeof v === "string" && v.trim().length > 0 ? v.trim() : fallback;
}

function pick<T extends string>(v: unknown, allowed: T[], fallback: T): T {
  return allowed.includes(v as T) ? (v as T) : fallback;
}

export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("No JSON object found in model response");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

/**
 * Shloka guard: only keep verses that carry real Sanskrit (Devanagari),
 * a source, and a meaning. Never let the model pass off prose as scripture.
 */
function normalizeShlokas(raw: unknown, fb: (key: MessageKey) => string): Shloka[] {
  if (!Array.isArray(raw)) return [];
  const out: Shloka[] = [];
  for (const item of raw.slice(0, 4)) {
    if (typeof item !== "object" || item === null) continue;
    const o = item as Record<string, unknown>;
    const sanskrit = str(o.sanskrit, "");
    const source = sanitize(str(o.source, ""));
    const meaning = sanitize(str(o.meaning, ""));
    if (!DEVANAGARI.test(sanskrit) || !source || !meaning) continue;
    if (sanskrit.length < 12) continue;
    out.push({
      source,
      sanskrit: clean(sanskrit),
      meaning,
      relevance: sanitize(str(o.relevance, fb("fallback.shlokaRelevance"))),
    });
    if (out.length >= 3) break;
  }
  return out;
}

/**
 * Paraphrased references need a source and a teaching. Optional: a missing
 * list never fails the reading, since shlokas already carry the hard check.
 */
function normalizeShastraRefs(raw: unknown, fb: (key: MessageKey) => string): ShastraRef[] {
  if (!Array.isArray(raw)) return [];
  const out: ShastraRef[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue;
    const o = item as Record<string, unknown>;
    const source = sanitize(str(o.source, ""));
    const teaching = sanitize(str(o.teaching, ""));
    if (!source || !teaching) continue;
    out.push({
      source,
      tradition: sanitize(str(o.tradition, fb("fallback.tradition"))),
      teaching,
      relevance: sanitize(str(o.relevance, "")),
    });
    if (out.length >= 5) break;
  }
  return out;
}

export function normalizeInterpretation(
  raw: unknown,
  lens: DreamLens = "general",
  locale: Locale = "en",
): DreamInterpretation {
  const fb = (key: MessageKey) => translate(locale, key);
  if (typeof raw !== "object" || raw === null) {
    throw new Error("Model returned a non-object interpretation");
  }
  const o = raw as Record<string, unknown>;
  const mood = (o.mood ?? {}) as Record<string, unknown>;
  const emotionsRaw = Array.isArray(o.emotions) ? o.emotions : [];
  const symbolsRaw = Array.isArray(o.symbols) ? o.symbols : [];
  const readingRaw = Array.isArray(o.reading) ? o.reading : [];

  const emotions: DreamEmotion[] = emotionsRaw
    .filter((e): e is Record<string, unknown> => typeof e === "object" && e !== null)
    .slice(0, 5)
    .map((e) => {
      const rawEmoji = str(e.emoji, "🤔").slice(0, 8);
      const chars = Array.from(rawEmoji);
      const emoji = chars.some((ch) => ALLOWED_EMOJI.has(ch))
        ? (chars.find((ch) => ALLOWED_EMOJI.has(ch)) ?? "🤔")
        : "🤔";
      return {
        emoji,
        label: sanitize(str(e.label, fb("fallback.emotion"))),
        intensity: clamp(e.intensity, 50),
      };
    });

  const symbols = symbolsRaw
    .filter((s): s is Record<string, unknown> => typeof s === "object" && s !== null)
    .slice(0, 6)
    .map((s) => ({
      name: sanitize(str(s.name, fb("fallback.symbolName"))),
      meaning: sanitize(
        str(s.meaning, fb("fallback.symbolMeaning"))
      ),
      element: pick<DreamElement>(s.element, ELEMENTS, "celestial"),
    }));

  const reading = readingRaw
    .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
    .slice(0, 5)
    .map(sanitize);

  if (reading.length === 0 || emotions.length === 0 || symbols.length === 0) {
    throw new Error("Model response missing required interpretation parts");
  }

  const themesRaw = Array.isArray(o.themes) ? o.themes : [];
  const themes = themesRaw
    .map((t) => pick<DreamTheme>(t, THEMES, "mystery"))
    .filter((t, i, arr) => arr.indexOf(t) === i)
    .slice(0, 3);

  const lucidityWord = str(o.lucidity, "low").toLowerCase();

  const shlokas =
    lens === "hindu" ? normalizeShlokas(o.shlokas, fb) : [];

  const shastraRefs =
    lens === "hindu" ? normalizeShastraRefs(o.shastraRefs, fb) : [];

  if (lens === "hindu" && shlokas.length === 0) {
    throw new Error(
      "No usable shlokas came back. The model would not quote scripture it was unsure about. Try again."
    );
  }

  return {
    title: sanitize(str(o.title, fb("fallback.title"))),
    summary: sanitize(str(o.summary, fb("fallback.summary"))),
    reading,
    subconsciousMessage: sanitize(
      str(o.subconsciousMessage, fb("fallback.message"))
    ),
    mood: {
      positivity: clamp(mood.positivity, 50),
      label: sanitize(str(mood.label, fb("fallback.mood"))),
    },
    emotions,
    symbols,
    themes: themes.length > 0 ? themes : ["mystery"],
    vividness: clamp(o.vividness, 50),
    lucidity: pick<DreamLucidity>(lucidityWord, LUCIDITY, "low"),
    cosmicAdvice: sanitize(
      str(o.cosmicAdvice, fb("fallback.advice"))
    ),
    shlokas: shlokas.length > 0 ? shlokas : undefined,
    shastraRefs: shastraRefs.length > 0 ? shastraRefs : undefined,
    scriptureNote:
      lens === "hindu"
        ? sanitize(
            str(o.scriptureNote, fb("fallback.scriptureNote"))
          )
        : undefined,
  };
}
