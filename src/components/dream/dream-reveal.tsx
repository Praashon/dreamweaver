"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import {
  AlertCircle,
  BookOpenText,
  CheckCircle2,
  CloudRain,
  CloudRainWind,
  Dumbbell,
  Eye,
  Flame,
  Heart,
  HelpCircle,
  Landmark,
  Lightbulb,
  ListChecks,
  MessagesSquare,
  Moon,
  MoonStar,
  Smile,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { DreamInterpretation } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

const EMOTION_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  "😌": Smile,
  "😰": CloudRainWind,
  "😲": AlertCircle,
  "😢": CloudRain,
  "😠": Flame,
  "😴": Moon,
  "🤔": HelpCircle,
  "💪": Dumbbell,
  "🥰": Heart,
  "🌙": MoonStar,
};

export function DreamReveal({
  dream,
  providerLabel,
  model,
}: {
  dream: {
    id: string;
    title: string;
    description: string;
    interpretation: DreamInterpretation;
  };
  providerLabel: string;
  model: string;
}) {
  const t = useT();
  const rootRef = useRef<HTMLDivElement>(null);
  const data = dream.interpretation;

  // Quiet entrance: fade and rise, staggered.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-reveal]", {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        stagger: 0.06,
        clearProps: "all",
      });
      gsap.from("[data-meter-bar]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.9,
        delay: 0.25,
        ease: "power3.out",
        stagger: 0.08,
        clearProps: "transform",
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const moodBar =
    data.mood.positivity >= 60
      ? "bg-primary"
      : data.mood.positivity >= 40
        ? "bg-accent"
        : "bg-destructive";

  return (
    <div ref={rootRef} className="pb-4">
      {/* Header */}
      <div className="text-center">
        <p data-reveal className="text-xs font-medium uppercase tracking-[0.16em] text-primary">
          {t("reveal.kicker")}
        </p>
        <h1
          data-reveal
          className="font-display mt-3 text-balance text-3xl font-medium tracking-tight sm:text-5xl"
        >
          {data.title}
        </h1>
        <p
          data-reveal
          className="mx-auto mt-3.5 max-w-xl text-pretty leading-relaxed text-muted-foreground"
        >
          {data.summary}
        </p>
        <p data-reveal className="mt-2.5 text-xs text-muted-foreground/80">
          {dream.title !== data.title ? `${dream.title} · ` : ""}
          {providerLabel} · {model}
        </p>
      </div>

      {/* Meters */}
      <div className="mx-auto mt-8 grid max-w-2xl gap-4 sm:grid-cols-2">
        <Card data-reveal>
          <CardContent className="p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium">{t("reveal.mood")}</span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {data.mood.label} · {data.mood.positivity}%
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
              <div
                data-meter-bar
                className={cn("h-full rounded-full", moodBar)}
                style={{ width: `${data.mood.positivity}%` }}
              />
            </div>
          </CardContent>
        </Card>
        <Card data-reveal>
          <CardContent className="p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium">{t("reveal.detail")}</span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {data.vividness}%
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
              <div
                data-meter-bar
                className="h-full rounded-full bg-primary"
                style={{ width: `${data.vividness}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Feelings */}
      <h2 data-reveal className="font-display mt-12 text-center text-2xl font-medium">
        <MessagesSquare className="mr-1.5 inline size-5 text-primary" />
        {t("reveal.feelings")}
      </h2>
      <div className="mt-6 flex flex-wrap items-start justify-center gap-4">
        {data.emotions.map((emotion, i) => {
          const Icon =
            EMOTION_ICON[emotion.emoji] ?? HelpCircle;
          return (
            <div key={`${emotion.label}-${i}`} data-reveal className="w-24 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-xl border border-border bg-muted text-primary">
                <Icon className="size-6" />
              </div>
              <p className="mt-2 text-xs font-medium">{emotion.label}</p>
              <div className="mx-auto mt-1.5 h-1.5 w-14 overflow-hidden rounded-full bg-muted">
                <div
                  data-meter-bar
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${emotion.intensity}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Symbols */}
      <h2 data-reveal className="font-display mt-12 text-center text-2xl font-medium">
        <ListChecks className="mr-1.5 inline size-5 text-primary" />
        {t("reveal.symbols")}
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.symbols.map((symbol, i) => (
          <Card key={`${symbol.name}-${i}`} data-reveal>
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-medium">{symbol.name}</h3>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  {t(`element.${symbol.element}`)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {symbol.meaning}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Reading */}
      <h2 data-reveal className="font-display mt-12 text-center text-2xl font-medium">
        <BookOpenText className="mr-1.5 inline size-5 text-primary" />
        {t("reveal.reading")}
      </h2>
      <div className="mx-auto mt-6 max-w-2xl space-y-4">
        {data.reading.map((paragraph, i) => (
          <p
            key={i}
            data-reveal
            className="text-pretty text-[15px] leading-relaxed text-foreground/90"
          >
            {paragraph}
          </p>
        ))}
      </div>

      {/* Message */}
      <Card data-reveal className="mx-auto mt-12 max-w-2xl">
        <CardContent className="p-7 text-center sm:p-8">
          <div className="manuscript-rule mx-auto mb-4 max-w-[10rem]">
            <CheckCircle2 className="size-4 shrink-0 text-primary" />
          </div>
          <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
            {t("reveal.message")}
          </h3>
          <p className="font-display mt-3 text-pretty text-xl font-medium leading-relaxed sm:text-2xl">
            {data.subconsciousMessage}
          </p>
        </CardContent>
      </Card>

      {/* Advice */}
      <Card data-reveal className="mx-auto mt-6 max-w-2xl">
        <CardContent className="flex items-start gap-4 p-6">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
            <Lightbulb className="size-5" />
          </span>
          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
              {t("reveal.step")}
            </h3>
            <p className="mt-2 text-pretty leading-relaxed text-foreground/90">
              {data.cosmicAdvice}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Scripture (Hindu lens only) */}
      {data.shlokas && data.shlokas.length > 0 && (
        <>
          <h2
            data-reveal
            className="font-display mt-14 text-center text-2xl font-medium"
          >
            <Landmark className="mr-1.5 inline size-5 text-primary" />
            {t("reveal.shastra")}
          </h2>
          {data.scriptureNote && (
            <p
              data-reveal
              className="mx-auto mt-2 max-w-xl text-center text-xs text-muted-foreground"
            >
              {data.scriptureNote}
            </p>
          )}
          {data.shastraRefs && data.shastraRefs.length > 0 && (
            <div className="mx-auto mt-6 grid max-w-2xl gap-4">
              {data.shastraRefs.map((ref, i) => (
                <Card key={`${ref.source}-${i}`} data-reveal className="card-manuscript">
                  <CardContent className="p-6 pl-7">
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary">
                      {ref.tradition} · {ref.source}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-foreground/90">
                      {ref.teaching}
                    </p>
                    {ref.relevance && (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {ref.relevance}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          <div className="mx-auto mt-4 grid max-w-2xl gap-4">
            {data.shlokas.map((shloka, i) => (
              <Card key={`${shloka.source}-${i}`} data-reveal className="card-manuscript">
                <CardContent className="p-6 pl-7">
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary">
                    {shloka.source}
                  </p>
                  <p
                    lang="sa"
                    className="mt-3 text-pretty text-lg leading-[1.9] tracking-[0.01em]"
                  >
                    {shloka.sanskrit}
                  </p>
                  <div className="mt-4 border-t border-border pt-4">
                    <p className="text-sm leading-relaxed text-foreground/90">
                      {shloka.meaning}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {shloka.relevance}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Themes */}
      <div data-reveal className="mt-8 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-muted-foreground">{t("reveal.themes")}</span>
        {data.themes.map((theme) => (
          <span
            key={theme}
            className="rounded-full border border-border px-3 py-1 text-xs capitalize text-muted-foreground"
          >
            {t(`theme.${theme}`)}
          </span>
        ))}
        <span className="ml-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Eye className="size-3.5" />{" "}
          {t("reveal.awareness", { level: t(`lucidity.${data.lucidity}`) })}
        </span>
      </div>
    </div>
  );
}
