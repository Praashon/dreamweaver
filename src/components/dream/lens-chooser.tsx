"use client";

import { useState } from "react";
import { BookOpen, Landmark } from "lucide-react";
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

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-xl font-semibold tracking-tight">
          {t("lens.title")}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t("lens.subtitle")}
        </p>

        <div className="mt-6 grid gap-3">
          <button
            type="button"
            onMouseEnter={() => setHovered("general")}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onChoose("general")}
            className={cn(
              "flex items-start gap-4 rounded-xl border border-border p-4 text-left transition-colors hover:border-primary",
              hovered === "general" && "bg-primary-soft"
            )}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
              <BookOpen className="size-5" />
            </span>
            <span>
              <span className="font-display block font-semibold">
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
              "flex items-start gap-4 rounded-xl border border-border p-4 text-left transition-colors hover:border-primary",
              hovered === "hindu" && "bg-primary-soft"
            )}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
              <Landmark className="size-5" />
            </span>
            <span>
              <span className="font-display block font-semibold">
                {t("lens.hindu.title")}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                {t("lens.hindu.body")}
              </span>
            </span>
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <Button type="button" variant="ghost" onClick={onCancel}>
            {t("lens.cancel")}
          </Button>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            {t("form.readingBy", { provider: providerLabel })}
          </span>
        </div>
      </div>
    </div>
  );
}
