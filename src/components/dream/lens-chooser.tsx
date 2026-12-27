"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Landmark } from "lucide-react";
import { gsap } from "gsap";
import { Button } from "@/components/ui/button";
import type { DreamLens } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

export function LensChooser({
  open,
  onChoose,
  onCancel,
  providerLabel,
}: {
  open: boolean;
  onChoose: (lens: DreamLens) => void;
  onCancel: () => void;
  providerLabel: string;
}) {
  const t = useT();
  const [hovered, setHovered] = useState<DreamLens | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // showModal() supplies the focus trap, focus restore, Escape and top layer.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (dialogRef.current) {
        gsap.fromTo(
          dialogRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.25, ease: "power2.out" },
        );
      }
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, y: 12, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.35,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
      }
    });

    return () => ctx.revert();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lens-chooser-title"
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none place-items-center bg-foreground/40 p-4 text-foreground backdrop-blur-sm backdrop:bg-transparent open:grid"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onCancel();
      }}
      onClose={onCancel}
    >
      <div
        ref={panelRef}
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl sm:p-8"
      >
        <div className="manuscript-rule mb-4 max-w-[8rem]">
          <span
            className="size-1.5 rotate-45 bg-primary/70"
            aria-hidden="true"
          />
        </div>
        <h2
          id="lens-chooser-title"
          className="font-display text-2xl font-medium tracking-tight"
        >
          {t("lens.title")}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {t("lens.subtitle")}
        </p>

        <div className="mt-6 grid gap-3">
          <button
            type="button"
            onMouseEnter={() => setHovered("general")}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onChoose("general")}
            className={cn(
              "group relative flex cursor-pointer items-start gap-4 overflow-hidden rounded-xl border border-border p-4 text-left transition-all duration-200 hover:border-primary/60",
              hovered === "general" && "bg-primary-softer",
            )}
          >
            {/* Subtle compass / lunar geometry watermark */}
            <svg
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 -right-6 size-28 text-primary/[0.08] transition-transform duration-500 group-hover:scale-110 group-hover:text-primary/[0.15]"
            >
              <circle
                cx="60"
                cy="60"
                r="42"
                stroke="currentColor"
                strokeWidth="1"
              />
              <circle
                cx="60"
                cy="60"
                r="26"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="2 5"
              />
              <path
                d="M68 42a20 20 0 1 0 10 34 16 16 0 1 1-10-34Z"
                stroke="currentColor"
                strokeWidth="1"
              />
            </svg>

            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary transition-transform duration-200 group-hover:scale-105">
              <BookOpen className="size-5" />
            </span>
            <span className="relative">
              <span className="font-display block text-lg font-medium">
                {t("lens.general.title")}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                {t("lens.general.body")}
              </span>
            </span>
          </button>

          <button
            type="button"
            onMouseEnter={() => setHovered("hindu")}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onChoose("hindu")}
            className={cn(
              "group relative flex cursor-pointer items-start gap-4 overflow-hidden rounded-xl border border-border p-4 text-left transition-all duration-200 hover:border-primary/60",
              hovered === "hindu" && "bg-primary-softer",
            )}
          >
            {/* Subtle 8-petal lotus / mandala geometry watermark */}
            <svg
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 -right-6 size-28 text-primary/[0.08] transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110 group-hover:text-primary/[0.15]"
            >
              <circle
                cx="60"
                cy="60"
                r="44"
                stroke="currentColor"
                strokeWidth="1"
              />
              <rect
                x="32"
                y="32"
                width="56"
                height="56"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <rect
                x="32"
                y="32"
                width="56"
                height="56"
                transform="rotate(45 60 60)"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <circle
                cx="60"
                cy="60"
                r="10"
                stroke="currentColor"
                strokeWidth="1"
              />
            </svg>

            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary transition-transform duration-200 group-hover:scale-105">
              <Landmark className="size-5" />
            </span>
            <span className="relative">
              <span className="font-display block text-lg font-medium">
                {t("lens.hindu.title")}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                {t("lens.hindu.body")}
              </span>
            </span>
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
          <Button type="button" variant="ghost" onClick={onCancel}>
            {t("lens.cancel")}
          </Button>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            {t("form.readingBy", { provider: providerLabel })}
          </span>
        </div>
      </div>
    </dialog>
  );
}
