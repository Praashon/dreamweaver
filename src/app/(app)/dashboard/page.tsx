import type { Metadata } from "next";
import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { BookHeart, FolderOpen, LineChart, Plus } from "lucide-react";
import { db } from "@/db";
import { dreams } from "@/db/schema";
import { requireUser } from "@/lib/auth/guard";
import { PROVIDER_META } from "@/lib/ai/provider-meta";
import type { AiProvider, DreamInterpretation, DreamTheme } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemedArtwork } from "@/components/ui/themed-artwork";
import { Reveal } from "@/components/motion/reveal";
import {
  JournalExplorer,
  type JournalDreamItem,
} from "@/components/dream/journal-explorer";
import { DangerZone } from "@/components/dream/danger-zone";
import { formatDate } from "@/lib/utils";
import { getT } from "@/lib/i18n/server";
import { readingFor, titleFor } from "@/lib/i18n/reading";
import { renderRich } from "@/lib/i18n/rich";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("meta.journal") };
}

// Reads the session cookie, so it must render per request.
export const dynamic = "force-dynamic";

const RING_R = 22;
const RING_C = 2 * Math.PI * RING_R;

export default async function DashboardPage() {
  const { t, locale } = await getT();
  const user = await requireUser("/dashboard");

  const rows = await db
    .select({
      id: dreams.id,
      title: dreams.title,
      interpretedAt: dreams.interpretedAt,
      provider: dreams.provider,
      model: dreams.model,
      lens: dreams.lens,
      favorite: dreams.favorite,
      interpretation: dreams.interpretation,
      translations: dreams.translations,
    })
    .from(dreams)
    .where(eq(dreams.userId, user.id))
    .orderBy(desc(dreams.interpretedAt))
    .limit(60);

  const [totals] = await db
    .select({ total: count() })
    .from(dreams)
    .where(eq(dreams.userId, user.id));

  const favorites = rows.filter((r) => r.favorite);
  const total = totals?.total ?? 0;

  // averages across everything in view
  const avg = (sel: (i: DreamInterpretation) => number) =>
    rows.length === 0
      ? 0
      : Math.round(
          rows.reduce((acc, r) => acc + sel(r.interpretation), 0) / rows.length,
        );

  const positivity = avg((i) => i.mood.positivity);
  const avgVividness = avg((i) => i.vividness);

  // top theme across all dreams
  const themeCount = new Map<DreamTheme, number>();
  for (const r of rows) {
    for (const theme of r.interpretation.themes) {
      themeCount.set(theme, (themeCount.get(theme) ?? 0) + 1);
    }
  }
  const topTheme =
    [...themeCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const explorerItems: JournalDreamItem[] = rows.map((row) => {
    const { interpretation } = readingFor(
      locale,
      row.interpretation,
      row.translations,
    );
    return {
      id: row.id,
      title: titleFor(row.title, row.interpretation, interpretation),
      date: formatDate(row.interpretedAt, locale),
      lens: row.lens,
      provider:
        PROVIDER_META[row.provider as AiProvider]?.label ?? row.provider,
      summary: interpretation.summary,
      mood: interpretation.mood.label,
      positivity: interpretation.mood.positivity,
      vividness: interpretation.vividness,
      themes: interpretation.themes,
      favorite: row.favorite,
    };
  });

  return (
    <div className="mx-auto max-w-5xl">
      {/* Theme-Adaptive Observatory Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-[0_20px_50px_-24px_var(--shadow-elevated)]">
        <ThemedArtwork
          lightSrc="/images/journal-observatory-light.jpg"
          darkSrc="/images/journal-observatory.jpg"
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="opacity-45 dark:opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card/95 via-card/85 to-card/65" />

        <div className="relative flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-primary">
              <span className="h-px w-5 bg-primary" aria-hidden="true" />
              {t("dash.kicker")}
            </p>
            <h1 className="font-display mt-2.5 text-3xl font-medium tracking-tight sm:text-4xl">
              {renderRich(locale, "dash.welcome", {
                name: (
                  <span className="text-primary">
                    {user.name?.split(" ")[0] ?? t("dash.fallbackName")}
                  </span>
                ),
              })}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {total === 0
                ? t("dash.empty")
                : total === 1
                  ? t("dash.count.one")
                  : t("dash.count.other", { n: total })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <RingGauge label={t("dash.stat.mood")} value={positivity} />
            <RingGauge label={t("dash.stat.vividness")} value={avgVividness} />

            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/dream">
                <Plus className="size-4" /> {t("dash.new")}
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <DangerZone />

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard
          icon={<FolderOpen className="size-5" />}
          label={t("dash.stat.total")}
          value={String(total)}
          tint="text-primary"
        />
        <StatCard
          icon={<BookHeart className="size-5" />}
          label={t("dash.stat.favorites")}
          value={String(favorites.length)}
          tint="text-accent"
        />
        <StatCard
          icon={<LineChart className="size-5" />}
          label={t("dash.stat.topTheme")}
          value={topTheme ? t(`theme.${topTheme}`) : t("dash.stat.none")}
          tint="text-primary"
          className="col-span-2 sm:col-span-1"
        />
      </div>

      {/* History */}
      <div className="mt-10 flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-medium">
          {t("dash.recent")}
        </h2>
      </div>

      {explorerItems.length === 0 ? (
        <Reveal>
          <Card className="mt-4 overflow-hidden border-dashed">
            <div className="relative h-32 w-full overflow-hidden border-b border-border bg-muted/50">
              <ThemedArtwork
                lightSrc="/images/shastra-folio-light.jpg"
                darkSrc="/images/shastra-folio.jpg"
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
            </div>
            <CardContent className="flex flex-col items-center gap-4 px-6 pb-10 pt-4 text-center sm:px-12">
              <div>
                <p className="font-display text-xl font-medium">
                  {t("dash.emptyTitle")}
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {t("dash.emptyBody")}
                </p>
              </div>
              <Button asChild className="w-full sm:w-auto">
                <Link href="/dream">{t("dash.emptyCta")}</Link>
              </Button>
            </CardContent>
          </Card>
        </Reveal>
      ) : (
        <JournalExplorer items={explorerItems} total={total} />
      )}
    </div>
  );
}

function RingGauge({ label, value }: { label: string; value: number }) {
  const offset = RING_C - (value / 100) * RING_C;
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card/85 px-3 py-2 backdrop-blur-sm">
      <div className="relative grid size-12 shrink-0 place-items-center">
        <svg viewBox="0 0 52 52" className="-rotate-90 size-12" aria-hidden="true">
          <circle
            cx="26"
            cy="26"
            r={RING_R}
            fill="none"
            className="stroke-muted-foreground/20"
            strokeWidth="3"
          />
          <circle
            cx="26"
            cy="26"
            r={RING_R}
            fill="none"
            className="stroke-primary"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={RING_C}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute text-[11px] font-semibold tabular-nums text-foreground">
          {value}%
        </span>
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tint,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tint: string;
  className?: string;
}) {
  return (
    <Card className={`card-dream ${className ?? ""}`}>
      <CardContent className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl bg-muted sm:size-11 ${tint}`}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[11px] uppercase tracking-wide text-muted-foreground sm:text-xs">
            {label}
          </p>
          <p className="font-display truncate text-lg font-medium capitalize tabular-nums sm:text-xl">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
