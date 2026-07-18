export const LOCALES = ["en", "ne"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "dreamweaver-locale";

/** Name of each language written in that language, for the toggle. */
export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  ne: "नेपाली",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}
