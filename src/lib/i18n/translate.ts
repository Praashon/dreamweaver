import { DEFAULT_LOCALE, type Locale } from "./config";
import { en, type MessageKey } from "./dictionaries/en";
import { ne } from "./dictionaries/ne";

export type { MessageKey };
export type Messages = Record<MessageKey, string>;
export type Vars = Record<string, string | number>;
export type TFunction = (key: MessageKey, vars?: Vars) => string;

export const DICTIONARIES: Record<Locale, Messages> = { en, ne };

export function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

/** Pure lookup, safe on the server, in the browser, and in tests. */
export function translate(locale: Locale, key: MessageKey, vars?: Vars): string {
  const message = DICTIONARIES[locale]?.[key] ?? DICTIONARIES[DEFAULT_LOCALE][key];
  return interpolate(message, vars);
}

export function createT(locale: Locale): TFunction {
  return (key, vars) => translate(locale, key, vars);
}
