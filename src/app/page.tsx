import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  ClipboardList,
  Clock,
  FileText,
  Heart,
  ListChecks,
  Lock,
  PenLine,
  Users,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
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

const WHAT = [
  { icon: FileText, key: "home.what.1" },
  { icon: ClipboardList, key: "home.what.2" },
  { icon: Users, key: "home.what.3" },
  { icon: Clock, key: "home.what.4" },
] as const;

const STEPS = [
  { icon: PenLine, key: "home.step.1" },
  { icon: ListChecks, key: "home.step.2" },
  { icon: BookOpen, key: "home.step.3" },
] as const;

const VALUES = [
  { icon: Lock, key: "home.value.1" },
  { icon: Heart, key: "home.value.2" },
] as const;

export default async function HomePage() {
  const { t } = await getT();
  return (
    <div>
      {/* ─────────────── Hero ─────────────── */}
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-20 sm:px-6 sm:pt-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-sm font-medium text-primary">
              {t("home.hero.kicker")}
            </p>
            <h1 className="font-display mt-3 text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
              {t("home.hero.title")}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
              {t("home.hero.body")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/dream">{t("home.hero.cta")}</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/#what">{t("home.hero.how")}</Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              {t("home.hero.note")}
            </p>
          </div>

          {/* Example card: shows exactly what users get */}
          <Reveal>
            <Card>
              <CardContent className="p-6">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t("home.example.label")}
                </p>
                <p className="font-display mt-3 text-lg font-semibold">
                  {t("home.example.title")}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t("home.example.body")}
                </p>
                <div className="mt-5 space-y-3">
                  <Meter label={t("home.example.calm")} value={62} />
                  <Meter label={t("home.example.detail")} value={78} />
                </div>
                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t("home.example.suggestionLabel")}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed">
                    {t("home.example.suggestion")}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* ─────────────── What / How / Who / When ─────────────── */}
      <section id="what" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Reveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {t("home.what.title")}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t("home.what.subtitle")}
          </p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {WHAT.map((item, i) => (
            <Reveal key={item.key} delay={i * 0.08}>
              <Card className="h-full">
                <CardContent className="p-6">
                  <span className="grid size-11 place-items-center rounded-lg bg-primary-soft text-primary">
                    <item.icon className="size-5" />
                  </span>
                  <h3 className="font-display mt-4 text-lg font-semibold">
                    {t(`${item.key}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {t(`${item.key}.body`)}
                  </p>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ─────────────── Steps ─────────────── */}
      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <Reveal>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("home.steps.title")}
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <Reveal key={step.key} delay={i * 0.1}>
                <Card className="h-full">
                  <CardContent className="p-6">
                    <span className="grid size-11 place-items-center rounded-lg bg-primary-soft text-primary">
                      <step.icon className="size-5" />
                    </span>
                    <h3 className="font-display mt-4 text-lg font-semibold">
                      {t(`${step.key}.title`)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {t(`${step.key}.body`)}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── Values + CTA ─────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2">
          {VALUES.map((v, i) => (
            <Reveal key={v.key} delay={i * 0.08}>
              <Card className="h-full">
                <CardContent className="p-6">
                  <span className="grid size-11 place-items-center rounded-lg bg-primary-soft text-primary">
                    <v.icon className="size-5" />
                  </span>
                  <h3 className="font-display mt-4 text-lg font-semibold">
                    {t(`${v.key}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {t(`${v.key}.body`)}
                  </p>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="mt-12 rounded-xl border border-border bg-card p-8 text-center sm:p-10">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {t("home.cta.title")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t("home.cta.body")}
            </p>
            <Button asChild size="lg" className="mt-6">
              <Link href="/dream">{t("home.cta.button")}</Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value}%</span>
      </div>
      <div className="mt-1.5 h-2 rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
