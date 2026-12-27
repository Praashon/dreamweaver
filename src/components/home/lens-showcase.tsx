"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import { VERSE_BANK } from "@/lib/ai/verse-bank";
import type { DreamLens } from "@/lib/types";

type SymbolKey = "water" | "moon" | "lamp" | "sky";

const SYMBOLS: {
  key: SymbolKey;
  elementKey:
    | "element.water"
    | "element.celestial"
    | "element.fire"
    | "element.air";
}[] = [
  { key: "water", elementKey: "element.water" },
  { key: "moon", elementKey: "element.celestial" },
  { key: "lamp", elementKey: "element.fire" },
  { key: "sky", elementKey: "element.air" },
];

const EMOTION_SPECTRUM = [
  { labelKey: "home.showcase.emotionCalm" as const, value: 82 },
  { labelKey: "home.showcase.emotionCuriosity" as const, value: 68 },
  { labelKey: "home.showcase.emotionClarity" as const, value: 91 },
];

const HOME_VERSE = VERSE_BANK.find((v) => v.id === "bu-1-3-28")!;

/**
 * Interactive dual-lens comparison on an open editorial surface.
 * Uses the grounded `bu-1-3-28` verse directly from `VERSE_BANK`.
 */
export function LensShowcase() {
  const t = useT();
  const [lens, setLens] = useState<DreamLens>("hindu");
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.25, y: 10 },
        { opacity: 1, y: 0, duration: 0.38, ease: "power2.out", clearProps: "all" },
      );
      const bars = el.querySelectorAll("[data-lens-bar]");
      if (bars.length > 0) {
        gsap.from(bars, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        });
      }
    }, el);

    return () => ctx.revert();
  }, [lens]);

  return (
    <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-start lg:gap-16">
      <div>
        <h2 className="font-display text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.75rem]">
          {t("home.showcase.title")}
        </h2>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
          {t("home.showcase.subtitle")}
        </p>

        {/* Quiet underline lens switch */}
        <div
          role="tablist"
          aria-label={t("home.showcase.title")}
          className="mt-8 flex border-b border-border"
        >
          {(
            [
              ["hindu", "home.showcase.tabShastra"],
              ["general", "home.showcase.tabGeneral"],
            ] as const
          ).map(([id, labelKey]) => {
            const active = lens === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLens(id)}
                className={cn(
                  "relative -mb-px cursor-pointer pb-3.5 pr-7 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-[15px]",
                  active
                    ? "font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t(labelKey)}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-primary"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Open reading canvas — no nested card boxes */}
      <div
        ref={panelRef}
        role="tabpanel"
        className="border-t border-border pt-7 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-1"
      >
        {lens === "hindu" ? (
          <div>
            <p className="text-sm font-medium text-primary">
              {t("home.showcase.shastraBadge")}
            </p>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-foreground/90 sm:text-[17px]">
              {t("home.showcase.shastraMeaning")}
            </p>

            <blockquote className="mt-8 border-l-2 border-primary/70 pl-5 sm:pl-6">
              <p
                lang="sa"
                className="font-display text-xl leading-[1.85] text-foreground sm:text-2xl"
              >
                {HOME_VERSE.sanskrit}
              </p>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                {t("home.showcase.shlokaMeaning")}
              </p>
              <footer className="mt-3 text-xs font-medium text-foreground/75">
                {t("home.showcase.shlokaSource")}
              </footer>
            </blockquote>
          </div>
        ) : (
          <div>
            <p className="text-sm font-medium text-primary">
              {t("home.showcase.generalBadge")}
            </p>
            <h3 className="font-display mt-3 text-2xl font-medium leading-snug sm:text-3xl">
              {t("home.example.title")}
            </h3>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-foreground/90">
              {t("home.example.body")}
            </p>

            <div className="mt-8 max-w-md space-y-5">
              {EMOTION_SPECTRUM.map((item) => (
                <div key={item.labelKey}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="text-foreground">{t(item.labelKey)}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {item.value}%
                    </span>
                  </div>
                  <div className="mt-2 h-1 overflow-hidden bg-border">
                    <div
                      data-lens-bar
                      className="h-full bg-primary"
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-8 border-t border-border pt-5 text-sm leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">
                {t("home.example.suggestionLabel")}:{" "}
              </span>
              {t("home.example.suggestion")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Calm typographic dream-symbol index without fake numeric gauges.
 */
export function SymbolIndex() {
  const t = useT();
  const [active, setActive] = useState<SymbolKey>("moon");
  const current = SYMBOLS.find((s) => s.key === active) ?? SYMBOLS[1];

  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-16">
      <div>
        {SYMBOLS.map((sym) => {
          const isSelected = sym.key === active;
          return (
            <button
              key={sym.key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setActive(sym.key)}
              className={cn(
                "editorial-row flex w-full cursor-pointer items-baseline justify-between gap-4 py-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isSelected
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "font-display text-2xl font-medium tracking-tight sm:text-3xl",
                  isSelected && "text-primary",
                )}
              >
                {t(`home.sym.${sym.key}.name`)}
              </span>
              <span className="text-xs sm:text-sm">
                {t(sym.elementKey)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="lg:pt-5">
        <p className="text-sm font-medium text-primary">
          {t(current.elementKey)}
        </p>
        <p className="font-display mt-3 max-w-lg text-2xl leading-[1.45] text-foreground sm:text-[1.75rem]">
          {t(`home.sym.${current.key}.note`)}
        </p>
        <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t("home.what.4.body")}
        </p>
      </div>
    </div>
  );
}
