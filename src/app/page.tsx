import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { EditorialPlate, HeroStage } from "@/components/motion/hero-stage";
import { LensShowcase, SymbolIndex } from "@/components/home/lens-showcase";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return {
    title: { absolute: t("meta.title") },
    description: t("meta.description"),
  };
}

const JOURNAL_ENTRIES = [
  { key: "home.bento.entry1" as const, shastra: true },
  { key: "home.bento.entry2" as const, shastra: false },
  { key: "home.bento.entry3" as const, shastra: true },
];

const ELEMENTS = [
  "element.water",
  "element.fire",
  "element.air",
  "element.earth",
  "element.celestial",
  "element.shadow",
] as const;

const STEPS = [
  "home.step.1",
  "home.step.2",
  "home.step.3",
] as const;

const ENGINES = ["Google Gemini", "Groq", "OpenRouter"];

export default async function HomePage() {
  const { t } = await getT();
  return (
    <div>
      {/* ─────────────── 1. Opening Hero ─────────────── */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-36">
        <HeroStage>
          <div className="mx-auto max-w-3xl text-center">
            <h1
              data-hero-item
              className="font-display text-balance text-[2.6rem] font-medium leading-[1.06] tracking-tight sm:text-6xl lg:text-[4.25rem]"
            >
              {t("home.hero.title")}
            </h1>
            <p
              data-hero-item
              className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              {t("home.hero.body")}
            </p>
            <div
              data-hero-item
              className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6"
            >
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/dream">{t("home.hero.cta")}</Link>
              </Button>
              <Link
                href="/#explore"
                className="text-sm font-medium text-foreground/80 underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                {t("home.hero.how")}
              </Link>
            </div>
          </div>

          <div className="mt-12 sm:mt-16">
            <EditorialPlate
              lightSrc="/images/hero-nocturne-light.jpg"
              darkSrc="/images/hero-nocturne.jpg"
              alt={t("home.hero.title")}
              priority
              sizes="(max-width: 1152px) 100vw, 1152px"
              aspectClass="aspect-[16/9] sm:aspect-[21/9]"
            />
          </div>
        </HeroStage>
      </section>

      {/* ─────────────── 2. Two Lenses (Interactive) ─────────────── */}
      <section id="explore" className="border-t border-border/80 bg-muted/25">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <Reveal>
            <LensShowcase />
          </Reveal>
        </div>
      </section>

      {/* ─────────────── 3. Shastra Folio Plate (Scale Shift) ─────────────── */}
      <section className="border-t border-border/80">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-end lg:gap-12">
              <h2 className="font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl">
                {t("home.bento.atlasKicker")}
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                {t("home.what.1.body")}
              </p>
            </div>
            <div className="mt-10">
              <EditorialPlate
                lightSrc="/images/shastra-folio-light.jpg"
                darkSrc="/images/shastra-folio.jpg"
                alt={t("home.bento.atlasKicker")}
                sizes="(max-width: 1152px) 100vw, 1152px"
                aspectClass="aspect-[16/9] sm:aspect-[21/9]"
              />
            </div>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
              {ELEMENTS.map((key) => (
                <span key={key}>{t(key)}</span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── 4. Interactive Symbol Index ─────────────── */}
      <section className="border-t border-border/80 bg-muted/25">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <Reveal>
            <div className="mb-10 max-w-xl">
              <h2 className="font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl">
                {t("reveal.symbols")}
              </h2>
            </div>
            <SymbolIndex />
          </Reveal>
        </div>
      </section>

      {/* ─────────────── 5. Private Journal Showcase ─────────────── */}
      <section className="border-t border-border/80">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <Reveal>
            <div className="grid gap-12 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-16">
              <EditorialPlate
                lightSrc="/images/journal-observatory-light.jpg"
                darkSrc="/images/journal-observatory.jpg"
                alt={t("home.bento.journalKicker")}
                sizes="(max-width: 1024px) 100vw, 55vw"
                aspectClass="aspect-[16/10]"
              />
              <div>
                <h2 className="font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl">
                  {t("home.bento.journalKicker")}
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
                  {t("home.what.3.body")}
                </p>

                <div className="mt-8">
                  {JOURNAL_ENTRIES.map((entry) => (
                    <div
                      key={entry.key}
                      className="editorial-row flex items-baseline justify-between gap-4 py-4"
                    >
                      <span className="font-display text-lg text-foreground sm:text-xl">
                        {t(entry.key)}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {entry.shastra
                          ? t("home.showcase.tabShastra")
                          : t("home.showcase.tabGeneral")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── 6. Three-Step Ledger ─────────────── */}
      <section className="border-t border-border/80 bg-muted/25">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <Reveal>
            <h2 className="font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl">
              {t("home.steps.title")}
            </h2>
            <div className="mt-10 grid gap-0 md:grid-cols-3 md:gap-12">
              {STEPS.map((key) => (
                <div
                  key={key}
                  className="border-t border-border py-6 md:py-7"
                >
                  <h3 className="font-display text-2xl font-medium text-foreground">
                    {t(`${key}.title`)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                    {t(`${key}.body`)}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── 7. Privacy & Engines ─────────────── */}
      <section className="border-t border-border/80">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <Reveal>
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h2 className="font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl">
                  {t("home.value.1.title")}
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
                  {t("home.value.1.body")}
                </p>
                <p className="mt-4 text-sm text-muted-foreground">
                  {t("home.bento.vaultKicker")} · {t("home.bento.vaultMeta")}
                </p>
              </div>
              <div className="lg:border-l lg:border-border lg:pl-14">
                <h2 className="font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl">
                  {t("home.what.2.title")}
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
                  {t("home.what.2.body")}
                </p>
                <div className="mt-6 flex flex-wrap gap-x-7 gap-y-2 border-t border-border pt-5 text-sm font-medium text-foreground">
                  {ENGINES.map((engine) => (
                    <span key={engine}>{engine}</span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── 8. Quiet Closing Sanctuary ─────────────── */}
      <section className="border-t border-border/80 bg-muted/25">
        <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 sm:py-32">
          <Reveal>
            <h2 className="font-display text-balance text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl">
              {t("home.cta.title")}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              {t("home.cta.body")}
            </p>
            <div className="mt-8">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/dream">{t("home.cta.button")}</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
