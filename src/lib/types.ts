/** Which tradition a reading comes from. */
export type DreamLens = "general" | "hindu";

export const DREAM_LENSES: DreamLens[] = ["general", "hindu"];

export const AI_PROVIDERS = ["gemini", "groq", "openrouter"] as const;
export type AiProvider = (typeof AI_PROVIDERS)[number];

/** Database rows may still name a retired provider, so those fall back to Gemini. */
export function toAiProvider(value: string | null | undefined): AiProvider {
  return AI_PROVIDERS.find((provider) => provider === value) ?? "gemini";
}

export type DreamMood = {
  /** 0 to 100, how positive the dream feels */
  positivity: number;
  label: string;
};

export type DreamEmotion = {
  emoji: string;
  label: string;
  /** 0 to 100 intensity */
  intensity: number;
};

export type DreamElement =
  | "air"
  | "water"
  | "earth"
  | "fire"
  | "celestial"
  | "shadow";

export type DreamSymbol = {
  name: string;
  meaning: string;
  element: DreamElement;
};

/** A paraphrased teaching from a text that is not quoted word for word. */
export type ShastraRef = {
  /** Text and section, e.g. "Agni Purana, svapnadhyaya" */
  source: string;
  /** Which kind of text, e.g. "Purana", "Nibandha", "Svapna shastra", "Veda" */
  tradition: string;
  /** Plain English summary of what the text teaches on this topic */
  teaching: string;
  /** One short line on why it fits this dream */
  relevance: string;
};

export type Shloka = {
  /** Where it comes from, e.g. "Rig Veda 8.48.3" */
  source: string;
  /** The Sanskrit lines in Devanagari */
  sanskrit: string;
  /** Plain English meaning, simple words */
  meaning: string;
  /** One short line on why this shloka fits this dream */
  relevance: string;
};

export type DreamTheme =
  | "flight"
  | "falling"
  | "chase"
  | "water"
  | "transformation"
  | "love"
  | "loss"
  | "mystery"
  | "future"
  | "nature"
  | "lucidity";

export type DreamLucidity = "low" | "medium" | "high";

export type DreamInterpretation = {
  /** Short plain headline for the dream */
  title: string;
  /** One short sentence: what this dream probably means */
  summary: string;
  /** Four short paragraphs in plain language */
  reading: string[];
  /** What this dream may be telling the dreamer */
  subconsciousMessage: string;
  mood: DreamMood;
  emotions: DreamEmotion[];
  symbols: DreamSymbol[];
  themes: DreamTheme[];
  /** 0 to 100, how detailed the dream sounds */
  vividness: number;
  lucidity: DreamLucidity;
  /** One small, practical suggestion */
  cosmicAdvice: string;
  /** Only present for Hindu lens readings */
  shlokas?: Shloka[];
  /** Only present for Hindu lens readings: what other texts teach, in paraphrase */
  shastraRefs?: ShastraRef[];
  /** Name of the shastric tradition texts, shown as a note */
  scriptureNote?: string;
};

export type AiJsonResponse = {
  interpretation: DreamInterpretation;
  provider: AiProvider;
  model: string;
};
