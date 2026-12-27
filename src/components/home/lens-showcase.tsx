"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Compass,
  Droplets,
  Flame,
  Landmark,
  Moon,
  Sparkles,
} from "lucide-react";
import { gsap } from "gsap";
import { ThemedArtwork } from "@/components/ui/themed-artwork";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import type { DreamLens } from "@/lib/types";

type SymbolKey = "water" | "moon" | "lamp" | "sky";

const SYMBOLS: {
  key: SymbolKey;
  icon: typeof Droplets;
  resonance: number;
  cx: number;
  cy: number;
}[] = [
  { key: "water", icon: Droplets, resonance: 86, cx: 24, cy: 34 },
  { key: "moon", icon: Moon, resonance: 92, cx: 74, cy: 26 },
  { key: "lamp", icon: Flame, resonance: 78, cx: 30, cy: 74 },
  { key: "sky", icon: Sparkles, resonance: 84, cx: 76, cy: 70 },
];

const EMOTION_SPECTRUM = [
  { labelKey: "home.showcase.emotionCalm" as const, value: 82 },
  { labelKey: "home.showcase.emotionCuriosity" as const, value: 68 },
  { labelKey: "home.showcase.emotionClarity" as const, value: 91 },
];

const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function LensShowcase() {
  const t = useT();
  const [lens, setLens] = useState<DreamLens>("hindu");
  const [activeSymbol, setActiveSymbol] = useState<SymbolKey>("moon");
  const plateRef = useRef<HTMLDivElement>(null);

  const selected = SYMBOLS.find((s) => s.key === activeSymbol) ?? SYMBOLS[1];
  const strokeOffset =
    RING_CIRCUMFERENCE - (selected.resonance / 100) * RING_CIRCUMFERENCE;

  useEffect(() => {
    const el = plateRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.2, y: 8 },
        { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", clearProps: "all" },
      );
      gsap.from("[data-lens-bar]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.75,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, el);

    return () => ctx.revert();
  }, [lens]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.16em] text-primary">
            <span className="h-px w-5 bg-primary/70" aria-hidden="true" />
            {t("home.showcase.kicker")}
          </p>
          <h2 className="font-display mt-3 text-3xl font-medium tracking-tight sm:text-4xl">
            {t("home.showcase.title")}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t("home.showcase.subtitle")}
          </p>
        </div>

        {/* Tactile lens switcher */}
        <div
          role="tablist"
          aria-label={t("home.showcase.title")}
          className="grid w-full grid-cols-2 rounded-xl border border-border bg-card p-1 shadow-sm sm:inline-grid sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lens === "hindu"}
            onClick={() => setLens("hindu")}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-all sm:text-sm",
              lens === "hindu"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Landmark className="size-4 shrink-0" />
            <span className="truncate">{t("home.showcase.tabShastra")}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lens === "general"}
            onClick={() => setLens("general")}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-all sm:text-sm",
              lens === "general"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <BookOpen className="size-4 shrink-0" />
            <span className="truncate">{t("home.showcase.tabGeneral")}</span>
          </button>
        </div>
      </div>

      {/* Dual visual stage (theme-adaptive) */}
      <div className="mt-8 grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
        {/* Left: Interactive Symbol Constellation */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-5 text-foreground shadow-[0_20px_50px_-24px_var(--shadow-elevated)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.15em] text-primary">
              <Compass className="size-3.5" />
              {t("home.showcase.tapSymbol")}
            </span>

            {/* Live circular resonance gauge */}
            <div className="flex items-center gap-2.5">
              <div className="relative grid size-12 place-items-center">
                <svg
                  viewBox="0 0 48 48"
                  className="-rotate-90 size-12"
                  aria-hidden="true"
                >
                  <circle
                    cx="24"
                    cy="24"
                    r={RING_RADIUS}
                    fill="none"
                    className="stroke-muted-foreground/20"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r={RING_RADIUS}
                    fill="none"
                    className="stroke-primary transition-all duration-500 ease-out"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={strokeOffset}
                  />
                </svg>
                <span className="absolute text-[11px] font-semibold tabular-nums">
                  {selected.resonance}%
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Constellation SVG + Symbol Nodes */}
          <div className="relative my-4 h-60 w-full rounded-xl border border-border/60 bg-muted/30 sm:h-64">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {/* Concentric subtle orbital hairlines */}
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                className="stroke-foreground/15"
                strokeWidth="0.4"
                strokeDasharray="1.5 2.5"
              />
              <circle
                cx="50"
                cy="50"
                r="22"
                fill="none"
                className="stroke-primary/25"
                strokeWidth="0.4"
              />
              {/* Constellation filaments linking the 4 symbols */}
              <path
                d="M24 34 L74 26 L76 70 L30 74 Z"
                fill="none"
                className="stroke-foreground/15"
                strokeWidth="0.45"
              />
              <line
                x1="24"
                y1="34"
                x2="76"
                y2="70"
                className="stroke-primary/25"
                strokeWidth="0.4"
                strokeDasharray="1.5 2"
              />
              <line
                x1="74"
                y1="26"
                x2="30"
                y2="74"
                className="stroke-primary/25"
                strokeWidth="0.4"
                strokeDasharray="1.5 2"
              />
            </svg>

            {SYMBOLS.map((sym) => {
              const Icon = sym.icon;
              const active = sym.key === activeSymbol;
              return (
                <button
                  key={sym.key}
                  type="button"
                  onClick={() => setActiveSymbol(sym.key)}
                  style={{ left: `${sym.cx}%`, top: `${sym.cy}%` }}
                  aria-pressed={active}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-none"
                >
                  <span
                    className={cn(
                      "grid size-12 place-items-center rounded-full border transition-all duration-300 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-ring sm:size-13",
                      active
                        ? "scale-110 border-primary bg-primary text-primary-foreground shadow-[0_0_0_6px_var(--primary-soft)]"
                        : "border-border bg-card text-foreground shadow-sm hover:border-primary/60 hover:text-primary",
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span
                    className={cn(
                      "mt-1.5 block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors",
                      active ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {t(`home.sym.${sym.key}.name`)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected symbol micro-insight */}
          <div className="rounded-xl border border-border bg-muted/45 p-4">
            <p className="font-display text-lg font-medium text-foreground">
              {t(`home.sym.${selected.key}.name`)}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {t(`home.sym.${selected.key}.note`)}
            </p>
          </div>
        </div>

        {/* Right: Live Lens Interpretation Plate */}
        <div
          ref={plateRef}
          className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-[0_20px_50px_-24px_var(--shadow-elevated)]"
        >
          {lens === "hindu" ? (
            <>
              <div className="relative aspect-[21/9] w-full overflow-hidden border-b border-border bg-muted/50">
                <ThemedArtwork
                  lightSrc="/images/shastra-folio-light.svg"
                  darkSrc="/images/shastra-folio.jpg"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card/95 via-card/30 to-transparent" />
                <span className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-card/85 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-primary backdrop-blur-sm">
                  <Landmark className="size-3" />
                  {t("home.showcase.shastraBadge")}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t("home.showcase.shastraMeaning")}
                  </p>

                  <div className="card-manuscript mt-5 rounded-xl p-4 pl-5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-primary">
                      {t("home.showcase.shlokaSource")}
                    </p>
                    <p
                      lang="sa"
                      className="mt-2 text-base leading-[1.85] text-foreground"
                    >
                      स वा एष न तत्र रथा न रथयोगा न पन्थानो भवन्ति, अथ रथान् रथयोगान् पथः सृजते ।
                    </p>
                    <p className="mt-2 border-t border-border pt-2 text-xs leading-relaxed text-muted-foreground">
                      {t("home.showcase.shlokaMeaning")}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-primary">
                  <BookOpen className="size-3" />
                  {t("home.showcase.generalBadge")}
                </span>

                <p className="font-display mt-5 text-2xl font-medium leading-snug">
                  {t("home.example.title")}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {t("home.showcase.generalMeaning")}
                </p>

                {/* Animated Emotion Spectrum */}
                <div className="mt-6 space-y-4 rounded-xl border border-border bg-muted/45 p-5">
                  {EMOTION_SPECTRUM.map((item) => (
                    <div key={item.labelKey}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">
                          {t(item.labelKey)}
                        </span>
                        <span className="tabular-nums text-muted-foreground">
                          {item.value}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-background">
                        <div
                          data-lens-bar
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-border pt-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {t("home.example.suggestionLabel")}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
                  {t("home.example.suggestion")}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
