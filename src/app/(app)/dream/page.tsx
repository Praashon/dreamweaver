import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, KeyRound, Landmark, Sparkles } from "lucide-react";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { userPrefs } from "@/db/schema";
import { requireUser } from "@/lib/auth/guard";
import { PROVIDER_META } from "@/lib/ai/provider-meta";
import type { AiProvider } from "@/lib/types";
import { DreamForm } from "@/components/dream/dream-form";
import { Card, CardContent } from "@/components/ui/card";
import { ThemedArtwork } from "@/components/ui/themed-artwork";
import { getT } from "@/lib/i18n/server";
import { renderRich } from "@/lib/i18n/rich";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("meta.interpret") };
}

// Reads the session cookie, so it must render per request.
export const dynamic = "force-dynamic";

export default async function DreamPage() {
  const { t, locale } = await getT();
  const user = await requireUser("/dream");

  const prefsRows = await db
    .select()
    .from(userPrefs)
    .where(eq(userPrefs.userId, user.id))
    .limit(1);
  const provider = (prefsRows[0]?.aiProvider ?? "gemini") as AiProvider;
  const meta = PROVIDER_META[provider];

  return (
    <div className="mx-auto max-w-5xl">
      {/* Theme-Adaptive Nocturnal Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-[0_20px_50px_-24px_var(--shadow-elevated)]">
        <ThemedArtwork
          lightSrc="/images/hero-nocturne-light.svg"
          darkSrc="/images/hero-nocturne.jpg"
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="opacity-45 dark:opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card/95 via-card/85 to-card/55" />

        <div className="relative flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-end sm:p-8">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-primary">
              <span className="h-px w-5 bg-primary" aria-hidden="true" />
              {t("dream.kicker")}
            </p>
            <h1 className="font-display mt-2.5 text-3xl font-medium tracking-tight sm:text-4xl">
              {t("dream.title")}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              {t("dream.body")}
            </p>
          </div>

          <Link
            href="/settings"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-card/85 px-3.5 py-1.5 text-xs font-medium text-foreground backdrop-blur-sm transition-colors hover:border-primary/60 hover:text-primary"
          >
            <span className="size-1.5 rounded-full bg-primary" />
            {meta.label}
          </Link>
        </div>
      </div>

      {/* Main Two-Column Ritual Stage */}
      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1.32fr_0.68fr]">
        <DreamForm providerLabel={meta.label} />

        {/* Visual Lens Preview & Engine Sidebar */}
        <div className="grid gap-4">
          <Card className="overflow-hidden">
            <div className="relative aspect-[16/7] w-full overflow-hidden border-b border-border bg-muted/50">
              <ThemedArtwork
                lightSrc="/images/shastra-folio-light.svg"
                darkSrc="/images/shastra-folio.jpg"
                sizes="(max-width: 1024px) 100vw, 360px"
                className="opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card/95 via-card/35 to-transparent" />
              <span className="absolute bottom-2.5 left-4 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-primary">
                <Sparkles className="size-3" />
                {t("dream.lensPreviewTitle")}
              </span>
            </div>

            <CardContent className="space-y-3 p-5">
              <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                  <Landmark className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-medium">
                    {t("lens.hindu.title")}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {t("lens.hindu.body")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                  <BookOpen className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-medium">
                    {t("lens.general.title")}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {t("lens.general.body")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-dashed">
            <CardContent className="flex items-start gap-3 p-5 text-sm text-muted-foreground">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                <KeyRound className="size-4" />
              </span>
              <p className="text-xs leading-relaxed sm:text-sm">
                {renderRich(locale, "dream.engine", {
                  provider: (
                    <span className="font-medium text-foreground">
                      {meta.label}
                    </span>
                  ),
                  settings: (
                    <Link
                      href="/settings"
                      className="font-medium text-primary hover:underline"
                    >
                      {t("nav.settings")}
                    </Link>
                  ),
                })}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
