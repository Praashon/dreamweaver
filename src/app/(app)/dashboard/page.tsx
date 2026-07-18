import type { Metadata } from "next";
import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import {
  BookHeart,
  BookOpen,
  Eye,
  FolderOpen,
  LineChart,
  Plus,
} from "lucide-react";
import { db } from "@/db";
import { dreams } from "@/db/schema";
import { requireUser } from "@/lib/auth/guard";
import { PROVIDER_META } from "@/lib/ai/provider-meta";
import type { AiProvider, DreamInterpretation, DreamTheme } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { DreamCard } from "@/components/dream/dream-card";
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
          rows.reduce((acc, r) => acc + sel(r.interpretation), 0) / rows.length
        );

  const positivity = avg((i) => i.mood.positivity);
  const avgVividness = avg((i) => i.vividness);

  // top theme across all dreams
  const themeCount = new Map<DreamTheme, number>();
  for (const r of rows) {
    for (const t of r.interpretation.themes) {
      themeCount.set(t, (themeCount.get(t) ?? 0) + 1);
    }
  }
  const topTheme =
    [...themeCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
            {t("dash.kicker")}
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {renderRich(locale, "dash.welcome", {
              name: (
                <span className="text-gold-gradient">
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
        <Button asChild>
          <Link href="/dream">
            <Plus className="size-4" /> {t("dash.new")}
          </Link>
        </Button>
      </div>

      <DangerZone />

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
          icon={<BookHeart className="size-5" />}
          label={t("dash.stat.mood")}
          value={`${positivity}%`}
          tint="text-primary"
        />
        <StatCard
          icon={<Eye className="size-5" />}
          label={t("dash.stat.vividness")}
          value={`${avgVividness}%`}
          tint="text-secondary"
        />
        <StatCard
          icon={<LineChart className="size-5" />}
          label={t("dash.stat.topTheme")}
          value={topTheme ? t(`theme.${topTheme}`) : t("dash.stat.none")}
          tint="text-primary"
        />
      </div>

      {/* History */}
      <h2 className="font-display mt-12 text-xl font-semibold">
        {t("dash.recent")}
      </h2>
      {rows.length === 0 ? (
        <Reveal>
          <Card className="mt-4 border-dashed">
            <CardContent className="flex flex-col items-center gap-4 p-12 text-center">
              <span className="grid size-16 place-items-center rounded-xl bg-primary-soft text-primary">
                <BookOpen className="size-7" />
              </span>
              <div>
                <p className="font-medium">{t("dash.emptyTitle")}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("dash.emptyBody")}
                </p>
              </div>
              <Button asChild>
                <Link href="/dream">{t("dash.emptyCta")}</Link>
              </Button>
            </CardContent>
          </Card>
        </Reveal>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {rows.map((row, i) => {
            const { interpretation } = readingFor(
              locale,
              row.interpretation,
              row.translations,
            );
            const dream = {
              ...row,
              title: titleFor(row.title, row.interpretation, interpretation),
              interpretation,
            };
            return (
            <Reveal key={dream.id} delay={Math.min(i * 0.06, 0.4)}>
              <DreamCard
                id={dream.id}
                title={dream.title}
                date={formatDate(dream.interpretedAt, locale)}
                lens={dream.lens}
                provider={
                  PROVIDER_META[dream.provider as AiProvider]?.label ??
                  dream.provider
                }
                summary={dream.interpretation.summary}
                mood={dream.interpretation.mood.label}
                positivity={dream.interpretation.mood.positivity}
                vividness={dream.interpretation.vividness}
                themes={dream.interpretation.themes}
                favorite={dream.favorite}
              />
            </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tint: string;
}) {
  return (
    <Card className="card-dream">
      <CardContent className="flex items-center gap-4 p-5">
        <span className={`grid size-11 place-items-center rounded-2xl bg-muted ${tint}`}>
          {icon}
        </span>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className="font-display text-lg font-semibold capitalize">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
