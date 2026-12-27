"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ThemedArtwork } from "@/components/ui/themed-artwork";

/**
 * Orchestrates the opening hero entrance on `/` for `[data-hero-item]`.
 * Respects `prefers-reduced-motion`.
 */
export function HeroStage({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-item]", {
        y: 16,
        opacity: 0,
        duration: 0.75,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "all",
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return <div ref={rootRef}>{children}</div>;
}

/**
 * Wide museum-print artwork plate for the opening hero and editorial bands.
 * Switches cleanly between warm-paper light and obsidian-stone dark plates.
 */
export function EditorialPlate({
  lightSrc,
  darkSrc,
  alt,
  priority = false,
  sizes,
  aspectClass = "aspect-[16/9]",
  className = "",
}: {
  lightSrc: string;
  darkSrc: string;
  alt: string;
  priority?: boolean;
  sizes: string;
  aspectClass?: string;
  className?: string;
}) {
  return (
    <div
      data-hero-item={priority ? "" : undefined}
      className={`editorial-plate-light relative w-full overflow-hidden rounded-2xl border border-border/80 ${aspectClass} ${className}`}
    >
      <ThemedArtwork
        lightSrc={lightSrc}
        darkSrc={darkSrc}
        alt={alt}
        priority={priority}
        sizes={sizes}
        className="transition-transform duration-1000 ease-out hover:scale-[1.015]"
      />
    </div>
  );
}
