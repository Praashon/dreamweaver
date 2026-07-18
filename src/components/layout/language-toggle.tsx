"use client";

import { Languages } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n/config";

/** Shows the language you would switch *to*, so one click flips the site. */
export function LanguageToggle() {
  const { locale, setLocale, t } = useI18n();
  const next: Locale = locale === "en" ? "ne" : "en";

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      lang={next}
      className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors hover:bg-muted"
      aria-label={t("lang.switchTo", { language: LOCALE_LABELS[next] })}
      title={t("lang.switch")}
    >
      <Languages className="size-5" />
      <span>{LOCALE_LABELS[next]}</span>
    </button>
  );
}
