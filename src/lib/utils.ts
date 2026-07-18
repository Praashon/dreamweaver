import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const DATE_LOCALES: Record<string, string> = { en: "en-US", ne: "ne-NP" };

export function formatDate(date: Date | string, locale = "en") {
  return new Date(date).toLocaleDateString(DATE_LOCALES[locale] ?? "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function timeAgo(date: Date | string) {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );
  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [3600, "minute"],
    [86400, "hour"],
    [86400 * 7, "day"],
    [86400 * 30, "week"],
    [86400 * 365, "month"],
    [Infinity, "year"],
  ];
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  let prev = 1;
  for (const [limit, unit] of units) {
    if (seconds < limit) {
      const divisor = unit === "second" ? 1 : prev;
      return rtf.format(-Math.floor(seconds / divisor), unit);
    }
    prev = limit;
  }
  return "a long time ago";
}

/**
 * Cut to `max` user-perceived characters. Plain `slice` can split a Devanagari
 * consonant from its vowel sign, which renders as a broken glyph.
 */
export function truncate(text: string, max: number): string {
  if (typeof Intl === "undefined" || !("Segmenter" in Intl)) {
    return text.slice(0, max);
  }
  const graphemes = Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
    (part) => part.segment,
  );
  return graphemes.length > max ? graphemes.slice(0, max).join("") : text;
}
