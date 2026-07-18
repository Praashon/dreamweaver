import Link from "next/link";
import { ChevronRight, Heart, Landmark } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getT } from "@/lib/i18n/server";
import type { DreamTheme } from "@/lib/types";

export async function DreamCard({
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
  const { t } = await getT();
  return (
    <Link href={`/dream/${id}`} className="group block">
      <Card className="card-dream h-full">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display truncate font-semibold group-hover:text-primary">
                {title}
              </h3>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                {date} · {provider}
                {lens === "hindu" && (
                  <span className="inline-flex items-center gap-0.5 text-primary">
                    <Landmark className="size-3" /> {t("card.shastra")}
                  </span>
                )}
              </p>
            </div>
            {favorite && (
              <Heart className="size-4 shrink-0 fill-current text-accent" />
            )}
          </div>

          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {summary}
          </p>

          <div className="mt-4 flex items-center gap-4 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-secondary" />
              {mood} · {positivity}%
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-primary" />
              {t("card.vivid", { n: vividness })}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {themes.slice(0, 3).map((theme) => (
              <span
                key={theme}
                className="rounded-full border border-border px-2 py-0.5 text-[10px] capitalize text-muted-foreground"
              >
                {t(`theme.${theme}`)}
              </span>
            ))}
          </div>

          <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
            {t("card.open")} <ChevronRight className="size-3.5" />
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
