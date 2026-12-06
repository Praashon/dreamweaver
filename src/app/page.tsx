import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Droplets,
  Flame,
  Heart,
  KeyRound,
  Landmark,
  ListChecks,
  Lock,
  Moon,
  Mountain,
  PenLine,
  ShieldCheck,
  Sparkles,
  Wind,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { HeroStage, SpecimenCard } from "@/components/motion/hero-stage";
import { LensShowcase } from "@/components/home/lens-showcase";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return {
    title: { absolute: t("meta.title") },
    description: t("meta.description"),
  };
}

const JOURNAL_MOCK = [
  { key: "home.bento.entry1" as const, vivid: 84, fav: true, shastra: true },
  { key: "home.bento.entry2" as const, vivid: 71, fav: false, shastra: false },
  { key: "home.bento.entry3" as const, vivid: 92, fav: true, shastra: true },
];

const ELEMENTS = [
  { icon: Droplets, key: "element.water" as const },
  { icon: Flame, key: "element.fire" as const },
  { icon: Wind, key: "element.air" as const },
  { icon: Mountain, key: "element.earth" as const },
  { icon: Sparkles, key: "element.celestial" as const },
  { icon: Moon, key: "element.shadow" as const },
];

const STEPS = [
  { icon: PenLine, num: "01", key: "home.step.1" as const },
  { icon: ListChecks, num: "02", key: "home.step.2" as const },
  { icon: BookOpen, num: "03", key: "home.step.3" as const },
];

export default async function HomePage() {
  const { t } = await getT();
  return (
    <div>
      {/* ─────────────── 1. Visual Hero ─────────────── */}
      <section className="border-b border-border/80">
        <HeroStage>
          <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-22 sm:px-6 sm:pb-22 sm:pt-30 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-12">
            <div>
              <p
                data-hero-item
                className="inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.16em] text-primary"
              >
                <span className="h-px w-6 bg-primary/70" aria-hidden="true" />
                {t("home.hero.kicker")}
              </p>
              <h1
                data-hero-item
                className="font-display mt-4 text-balance text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.35rem]"
              >
                {t("home.hero.title")}
              </h1>
              <p
                data-hero-item
                className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-[17px]"
              >
                {t("home.hero.body")}
              </p>

              <div
                data-hero-item
                className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
              >
                <Button asChild size="lg" className="group w-full sm:w-auto">
                  <Link href="/dream">
                    {t("home.hero.cta")}
                    <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  <Link href="/#explore">{t("home.hero.how")}</Link>
                </Button>
              </div>

              {/* Concise visual capability pills */}
              <div
                data-hero-item
                className="mt-6 flex flex-wrap items-center gap-2"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
                  <Landmark className="size-3.5 text-primary" />
                  {t("home.showcase.tabShastra")}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
                  <Lock className="size-3.5 text-primary" />
                  {t("home.value.1.title")}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
                  EN / ने
                </span>
              </div>
            </div>

            {/* Interactive editorial art specimen card */}
            <SpecimenCard
              lightArtworkSrc="/images/hero-nocturne-light.svg"
              darkArtworkSrc="/images/hero-nocturne.jpg"
              label={t("home.example.label")}
              title={t("home.example.title")}
              body={t("home.example.body")}
              calmLabel={t("home.example.calm")}
              detailLabel={t("home.example.detail")}
              suggestionLabel={t("home.example.suggestionLabel")}
              suggestion={t("home.example.suggestion")}
            />
          </div>
        </HeroStage>
      </section>

      {/* ─────────────── 2. Interactive Dual-Lens & Constellation ─────────────── */}
      <section id="explore" className="border-b border-border/80 bg-muted/35">
        <LensShowcase />
      </section>

      {/* ─────────────── 3. Visual Bento Showcase ─────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
              {t("home.what.title")}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t("home.what.subtitle")}
            </p>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          {/* Card 1: Private Dream Journal Timeline Mock */}
          <Reveal className="lg:col-span-7">
            <Card className="h-full overflow-hidden">
              <CardContent className="flex h-full flex-col justify-between gap-6 p-6 sm:p-7">
                <div>
                  <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-primary">
                    <BookOpen className="size-3.5" />
                    {t("home.bento.journalKicker")}
                  </span>
                  <h3 className="font-display mt-2.5 text-2xl font-medium">
                    {t("home.what.1.title")}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {t("home.what.1.body")}
                  </p>
                </div>

                {/* Mini visual journal archive */}
                <div className="space-y-2.5 rounded-xl border border-border bg-muted/45 p-3.5 sm:p-4">
                  {JOURNAL_MOCK.map((entry) => (
                    <div
                      key={entry.key}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border/80 bg-card px-3.5 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="size-2 shrink-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                        <span className="truncate text-xs font-medium sm:text-sm">
                          {t(entry.key)}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="hidden rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-medium text-primary sm:inline-flex">
                          {entry.shastra
                            ? t("home.showcase.tabShastra")
                            : t("home.showcase.tabGeneral")}
                        </span>
                        <span className="text-[11px] tabular-nums text-muted-foreground">
                          {entry.vivid}%
                        </span>
                        <Heart
                          className={
                            entry.fav
                              ? "size-3.5 fill-primary text-primary"
                              : "size-3.5 text-muted-foreground/40"
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Reveal>

          {/* Card 2: Elemental Symbol Atlas */}
          <Reveal delay={0.08} className="lg:col-span-5">
            <Card className="h-full">
              <CardContent className="flex h-full flex-col justify-between gap-6 p-6 sm:p-7">
                <div>
                  <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-primary">
                    <Sparkles className="size-3.5" />
                    {t("home.bento.atlasKicker")}
                  </span>
                  <h3 className="font-display mt-2.5 text-2xl font-medium">
                    {t("reveal.symbols")}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {t("home.what.4.body")}
                  </p>
                </div>

                {/* 6 Elemental Visual Badges */}
                <div className="grid grid-cols-3 gap-2.5">
                  {ELEMENTS.map((el) => (
                    <div
                      key={el.key}
                      className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-muted/40 px-2 py-3.5 text-center transition-colors hover:border-primary/40 hover:bg-primary-softer"
                    >
                      <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary">
                        <el.icon className="size-4" />
                      </span>
                      <span className="text-xs font-medium text-foreground">
                        {t(el.key)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Reveal>

          {/* Card 3: Encrypted BYOK Vault Visual */}
          <Reveal delay={0.12} className="lg:col-span-5">
            <Card className="h-full">
              <CardContent className="flex h-full flex-col justify-between gap-6 p-6 sm:p-7">
                <div>
                  <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-primary">
                    <Lock className="size-3.5" />
                    {t("home.bento.vaultKicker")}
                  </span>
                  <h3 className="font-display mt-2.5 text-2xl font-medium">
                    {t("home.value.1.title")}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {t("home.value.1.body")}
                  </p>
                </div>

                {/* Visual Key -> Encryption -> Provider Pipeline */}
                <div className="rounded-xl border border-border bg-muted/45 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid size-9 place-items-center rounded-lg border border-border bg-card text-primary">
                      <KeyRound className="size-4" />
                    </span>
                    <span className="h-px flex-1 border-t border-dashed border-primary/50" />
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary-soft px-3 py-1 text-[11px] font-medium text-primary">
                      <ShieldCheck className="size-3.5" />
                      {t("home.bento.vaultMeta")}
                    </span>
                    <span className="h-px flex-1 border-t border-dashed border-primary/50" />
                    <span className="grid size-9 place-items-center rounded-lg border border-border bg-card text-primary">
                      <Lock className="size-4" />
                    </span>
                  </div>
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {["Gemini", "Claude", "OpenRouter"].map((engine) => (
                      <span
                        key={engine}
                        className="rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
                      >
                        {engine}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Reveal>

          {/* Card 4: Three-Step Visual Journey */}
          <Reveal delay={0.16} className="lg:col-span-7">
            <Card className="h-full">
              <CardContent className="flex h-full flex-col justify-between gap-6 p-6 sm:p-7">
                <div>
                  <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-primary">
                    <ListChecks className="size-3.5" />
                    {t("home.steps.title")}
                  </span>
                  <h3 className="font-display mt-2.5 text-2xl font-medium">
                    {t("home.what.2.title")}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {t("home.what.2.body")}
                  </p>
                </div>

                {/* Connected 3-step visual flow */}
                <div className="grid gap-3 sm:grid-cols-3">
                  {STEPS.map((step) => (
                    <div
                      key={step.key}
                      className="rounded-xl border border-border bg-muted/40 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="grid size-9 place-items-center rounded-lg bg-primary-soft text-primary">
                          <step.icon className="size-4" />
                        </span>
                        <span className="font-display text-lg font-medium italic tabular-nums text-primary/65">
                          {step.num}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-medium text-foreground">
                        {t(`${step.key}.title`)}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {t(`${step.key}.body`)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Reveal>
        </div>

        {/* ─────────────── 4. Atmospheric Closing CTA ─────────────── */}
        <Reveal>
          <div className="relative mt-12 overflow-hidden rounded-2xl border border-border bg-card p-8 text-center shadow-[0_14px_36px_-24px_var(--shadow-elevated)] sm:mt-16 sm:p-12">
            <svg
              viewBox="0 0 240 240"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 size-52 text-primary/[0.08]"
            >
              <circle
                cx="120"
                cy="120"
                r="96"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="3 7"
              />
              <circle
                cx="120"
                cy="120"
                r="64"
                stroke="currentColor"
                strokeWidth="1"
              />
            </svg>

            <div className="manuscript-rule mx-auto mb-5 max-w-xs">
              <span
                className="size-1.5 rotate-45 bg-primary/70"
                aria-hidden="true"
              />
            </div>

            <h2 className="font-display relative text-3xl font-medium tracking-tight sm:text-4xl">
              {t("home.cta.title")}
            </h2>
            <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t("home.cta.body")}
            </p>
            <Button
              asChild
              size="lg"
              className="group relative mt-7 w-full sm:w-auto"
            >
              <Link href="/dream">
                {t("home.cta.button")}
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
