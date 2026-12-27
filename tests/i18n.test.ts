import assert from "node:assert/strict";
import { test } from "node:test";
import { DICTIONARIES, translate, type MessageKey } from "../src/lib/i18n/translate";
import { LOCALES, isLocale } from "../src/lib/i18n/config";
import { languageDirective } from "../src/lib/ai/prompt";
import { normalizeInterpretation } from "../src/lib/ai/normalize";
import { truncate } from "../src/lib/utils";

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const keys = Object.keys(DICTIONARIES.en) as MessageKey[];

test("every locale has exactly the English keys", () => {
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(DICTIONARIES[locale]).sort(), [...keys].sort(), locale);
  }
});

test("Nepali keeps the same {placeholders} as English", () => {
  for (const key of keys) {
    assert.deepEqual(
      placeholders(DICTIONARIES.ne[key]),
      placeholders(DICTIONARIES.en[key]),
      key,
    );
  }
});

test("Nepali strings are actually translated", () => {
  // Brand names, units and proper nouns may stay Latin, but prose must not.
  const untranslated = keys.filter(
    (k) => DICTIONARIES.ne[k] === DICTIONARIES.en[k] && /[a-z]{4,}/i.test(DICTIONARIES.en[k]),
  );
  assert.deepEqual(untranslated, []);
});

test("interpolation fills values and leaves unknown placeholders alone", () => {
  assert.equal(translate("en", "danger.deleted", { n: 3 }), "Deleted 3 dreams.");
  assert.match(translate("ne", "danger.deleted", { n: 3 }), /3/);
  assert.equal(translate("en", "err.noKey"), "No {provider} API key found. Add one in Settings first.");
});

test("locale guard rejects unknown values", () => {
  assert.equal(isLocale("ne"), true);
  assert.equal(isLocale("fr"), false);
  assert.equal(isLocale(undefined), false);
});

test("Nepali readings get a language directive; English stays untouched", () => {
  assert.equal(languageDirective("en"), "");
  assert.match(languageDirective("ne"), /Nepali/);
});

test("fallbacks for incomplete AI output follow the locale", () => {
  const raw = {
    reading: ["x"],
    emotions: [{ emoji: "🤔", intensity: 5 }],
    symbols: [{ name: "n", element: "water" }],
  };
  const ne = normalizeInterpretation(raw, "general", "ne");
  assert.equal(ne.title, DICTIONARIES.ne["fallback.title"]);
  const en = normalizeInterpretation(raw, "general");
  assert.equal(en.title, DICTIONARIES.en["fallback.title"]);
});

test("truncate never splits a Devanagari grapheme", () => {
  const text = "म डुबानमा परेको सहरमाथि उडिरहेको थिएँ";
  const out = truncate(text, 6);
  assert.ok(text.startsWith(out));
  assert.equal([...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(out)].length, 6);
});

import { detectReadingLocale, readingFor, titleFor } from "../src/lib/i18n/reading";
import { mergeWords } from "../src/lib/ai/translate-reading";
import type { DreamInterpretation } from "../src/lib/types";

const reading = (over: Partial<DreamInterpretation> = {}): DreamInterpretation => ({
  title: "Flying over water",
  summary: "A dream of freedom.",
  reading: ["You flew above a river.", "It feels like release."],
  subconsciousMessage: "You want room to breathe.",
  mood: { positivity: 70, label: "Calm" },
  emotions: [{ emoji: "😌", label: "Peace", intensity: 80 }],
  symbols: [{ name: "River", meaning: "Change", element: "water" }],
  themes: ["flight"],
  vividness: 60,
  lucidity: "low",
  cosmicAdvice: "Rest tonight.",
  shlokas: [
    { source: "Rig Veda 8.48.3", sanskrit: "अपाम सोमम अमृता अभूम", meaning: "We drank soma.", relevance: "Fits." },
  ],
  ...over,
});

const ne = reading({ title: "पानीमाथि उड्दै", summary: "स्वतन्त्रताको सपना।", reading: ["तपाईं नदीमाथि उड्नुभयो।"] });

test("detects the language a saved reading was written in", () => {
  assert.equal(detectReadingLocale(reading()), "en");
  assert.equal(detectReadingLocale(ne), "ne");
});

test("old readings show as-is in their own language and wait for a translation otherwise", () => {
  const en = reading();
  assert.equal(readingFor("en", en, {}).translated, true);
  assert.equal(readingFor("ne", en, {}).translated, false);
  assert.equal(readingFor("ne", en, {}).interpretation, en);
  const cached = readingFor("ne", en, { ne });
  assert.equal(cached.translated, true);
  assert.equal(cached.interpretation, ne);
  // A Nepali reading viewed in English is translated the other way.
  assert.equal(readingFor("en", ne, {}).translated, false);
  assert.equal(readingFor("ne", ne, {}).translated, true);
});

test("a typed dream title is kept; the reading's own title follows the language", () => {
  const en = reading();
  assert.equal(titleFor("My river dream", en, ne), "My river dream");
  assert.equal(titleFor(en.title, en, ne), ne.title);
});

test("merging a translation never touches numbers, enums, emoji or Sanskrit", () => {
  const en = reading();
  const merged = mergeWords(en, {
    title: "पानीमाथि उड्दै",
    summary: "स्वतन्त्रताको सपना।",
    reading: ["एक", "दुई"],
    subconsciousMessage: "सन्देश",
    moodLabel: "शान्त",
    emotionLabels: ["शान्ति"],
    symbols: [{ name: "नदी", meaning: "परिवर्तन" }],
    cosmicAdvice: "आराम गर्नुहोस्।",
    shlokas: [
      { meaning: "हामीले सोम पियौं।", relevance: "मिल्छ।", sanskrit: "नकली", source: "Fake 1.1" },
    ],
    shastraRefs: [],
    scriptureNote: "",
  });
  assert.equal(merged.title, "पानीमाथि उड्दै");
  assert.equal(merged.mood.positivity, 70);
  assert.equal(merged.emotions[0].emoji, "😌");
  assert.equal(merged.symbols[0].element, "water");
  assert.equal(merged.shlokas?.[0].sanskrit, en.shlokas?.[0].sanskrit);
  assert.equal(merged.shlokas?.[0].source, "Rig Veda 8.48.3");
  assert.deepEqual(merged.themes, ["flight"]);
  assert.equal(detectReadingLocale(merged), "ne");
});

test("a translation that drops or adds items is rejected", () => {
  assert.throws(() =>
    mergeWords(reading(), {
      reading: ["only one"],
      emotionLabels: ["x"],
      symbols: [{ name: "n", meaning: "m" }],
      shlokas: [{ meaning: "m", relevance: "r" }],
      shastraRefs: [],
    }),
  );
});
