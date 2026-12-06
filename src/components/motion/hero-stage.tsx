"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { Card, CardContent } from "@/components/ui/card";
import { ThemedArtwork } from "@/components/ui/themed-artwork";

/**
 * Orchestrates the opening hero entrance timeline on `/` for elements marked
 * with `[data-hero-item]`. Respects `prefers-reduced-motion`.
 */
export function HeroStage({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-item]", {
        y: 18,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "all",
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return <div ref={rootRef}>{children}</div>;
}

const GAUGE_R = 14;
const GAUGE_C = 2 * Math.PI * GAUGE_R;

/**
 * Interactive editorial specimen reading card for the landing hero.
 * Adapts seamlessly between Light and Dark themes via semantic tokens and
 * paired archival/nocturnal artwork.
 */
export function SpecimenCard({
  lightArtworkSrc,
  darkArtworkSrc,
  label,
  title,
  body,
  calmLabel,
  detailLabel,
  suggestionLabel,
  suggestion,
}: {
  lightArtworkSrc?: string;
  darkArtworkSrc?: string;
  label: string;
  title: string;
  body: string;
  calmLabel: string;
  detailLabel: string;
  suggestionLabel: string;
  suggestion: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-specimen-meter]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.05,
        delay: 0.38,
        stagger: 0.14,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, el);

    return () => ctx.revert();
  }, []);

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 4.4;
    const rotateX = (0.5 - py) * 4.4;

    gsap.to(el, {
      rotateX,
      rotateY,
      transformPerspective: 1000,
      duration: 0.45,
      ease: "power2.out",
      overwrite: "auto",
    });

    if (glowRef.current) {
      glowRef.current.style.background = `radial-gradient(360px circle at ${px * 100}% ${py * 100}%, var(--primary-softer), transparent 70%)`;
    }
  }

  function onPointerLeave() {
    setHovering(false);
    const el = cardRef.current;
    if (!el) return;
    gsap.to(el, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.65,
      ease: "power3.out",
      overwrite: "auto",
    });
  }

  return (
    <div
      data-hero-item
      ref={cardRef}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovering(true);
      }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative will-change-transform"
    >
      <Card className="group relative overflow-hidden border-border/90 shadow-[0_24px_60px_-24px_var(--shadow-elevated)]">
        {/* Whisper-soft pointer-following radial sheen */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{ opacity: hovering ? 1 : 0 }}
        />

        {/* Theme-adaptive Editorial Art Plate */}
        {lightArtworkSrc && darkArtworkSrc && (
          <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-muted/50 sm:aspect-[16/10]">
            <ThemedArtwork
              lightSrc={lightArtworkSrc}
              darkSrc={darkArtworkSrc}
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card/95 via-card/30 to-transparent" />

            {/* Top folio badge */}
            <div className="absolute inset-x-4 top-3.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/85 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-foreground backdrop-blur-sm">
                <span className="size-1.5 rounded-full bg-primary" />
                {label}
              </span>
              <span className="font-display rounded-full border border-border bg-card/80 px-2.5 py-0.5 text-xs italic tabular-nums text-muted-foreground backdrop-blur-sm">
                № 01
              </span>
            </div>

            {/* Bottom overlaid vividness ring & title */}
            <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
              <p className="font-display text-xl font-medium leading-snug tracking-tight text-foreground sm:text-2xl">
                {title}
              </p>
              <div className="relative grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card/85 backdrop-blur-sm">
                <svg
                  viewBox="0 0 36 36"
                  className="-rotate-90 size-10"
                  aria-hidden="true"
                >
                  <circle
                    cx="18"
                    cy="18"
                    r={GAUGE_R}
                    fill="none"
                    className="stroke-muted-foreground/20"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r={GAUGE_R}
                    fill="none"
                    className="stroke-primary"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={GAUGE_C}
                    strokeDashoffset={GAUGE_C * (1 - 0.78)}
                  />
                </svg>
                <span className="absolute text-[10px] font-semibold tabular-nums text-foreground">
                  78%
                </span>
              </div>
            </div>
          </div>
        )}

        <CardContent className="relative p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {body}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <SpecimenMeter label={calmLabel} value={62} />
            <SpecimenMeter label={detailLabel} value={78} />
          </div>

          <div className="mt-4 flex items-start gap-2.5 border-t border-border pt-4">
            <span
              className="mt-1.5 size-1.5 shrink-0 rotate-45 bg-primary"
              aria-hidden="true"
            />
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {suggestionLabel}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-foreground/90 sm:text-sm">
                {suggestion}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SpecimenMeter({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{value}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          data-specimen-meter
          className="h-full rounded-full bg-primary"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
