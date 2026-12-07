"use client";

import Link from "next/link";
import { ChevronRight, Heart, Landmark } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useT } from "@/lib/i18n/client";
import type { DreamTheme } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DreamCard({
  id,
  title,
  date,
  provider,
  lens,
  summary,
  mood,
  positivity,
  vividness,
  themes,
  favorite,
}: {
  id: string;
  title: string;
  date: string;
  provider: string;
  lens: string;
  summary: string;
  mood: string;
  positivity: number;
  vividness: number;
  themes: DreamTheme[];
  favorite: boolean;
}) {
  const t = useT();
  const isShastra = lens === "hindu";

  return (
    <Link href={`/dream/${id}`} className="group block h-full">
      <Card
        className={cn(
          "card-dream relative h-full overflow-hidden",
          isShastra && "card-manuscript",
        )}
      >
        <CardContent className={cn("flex h-full flex-col justify-between p-5", isShastra && "pl-6")}>
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display truncate text-lg font-medium transition-colors group-hover:text-primary">
                  {title}
                </h3>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  <span>
                    {date} · {provider}
                  </span>
                  {isShastra && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-medium text-primary">
                      <Landmark className="size-2.5" /> {t("card.shastra")}
                    </span>
                  )}
                </p>
              </div>
              {favorite && (
                <Heart className="size-4 shrink-0 fill-primary text-primary" />
              )}
            </div>

            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {summary}
            </p>
          </div>

          <div className="mt-4">
            {/* Visual mood & vividness micro-bars */}
            <div className="grid grid-cols-2 gap-3 text-[11px] tabular-nums text-muted-foreground">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate">{mood}</span>
                  <span className="font-medium text-foreground">
                    {positivity}%
                  </span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-secondary/75"
                    style={{ width: `${positivity}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate">{t("card.vivid", { n: vividness })}</span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${vividness}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {themes.slice(0, 3).map((theme) => (
                  <span
                    key={theme}
                    className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[10px] capitalize text-muted-foreground"
                  >
                    {t(`theme.${theme}`)}
                  </span>
                ))}
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
                {t("card.open")}{" "}
                <ChevronRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
