"use client";

import { useMemo, useState } from "react";
import { Heart, Landmark, Search, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { DreamCard } from "@/components/dream/dream-card";
import { useT } from "@/lib/i18n/client";
import type { DreamTheme } from "@/lib/types";
import { cn } from "@/lib/utils";

export type JournalDreamItem = {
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
};

type FilterKey = "all" | "favorites" | "hindu" | "general";

export function JournalExplorer({
  items,
  total,
}: {
  items: JournalDreamItem[];
  /** Every saved dream, which can exceed the loaded `items`. */
  total: number;
}) {
  const t = useT();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(
    () => ({
      all: items.length,
      favorites: items.filter((i) => i.favorite).length,
      hindu: items.filter((i) => i.lens === "hindu").length,
      general: items.filter((i) => i.lens === "general").length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === "favorites" && !item.favorite) return false;
      if (filter === "hindu" && item.lens !== "hindu") return false;
      if (filter === "general" && item.lens !== "general") return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.mood.toLowerCase().includes(q) ||
        item.themes.some((th) => t(`theme.${th}`).toLowerCase().includes(q))
      );
    });
  }, [items, filter, query, t]);

  const filters: {
    key: FilterKey;
    label: string;
    count: number;
    icon?: typeof Heart;
  }[] = [
    { key: "all", label: t("dash.filter.all"), count: counts.all },
    {
      key: "favorites",
      label: t("dash.filter.favorites"),
      count: counts.favorites,
      icon: Heart,
    },
    {
      key: "hindu",
      label: t("dash.filter.shastra"),
      count: counts.hindu,
      icon: Landmark,
    },
    {
      key: "general",
      label: t("dash.filter.general"),
      count: counts.general,
      icon: Sparkles,
    },
  ];

  return (
    <div className="mt-4">
      {/* Search + filter bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {filters.map((f) => {
            const active = filter === f.key;
            const Icon = f.icon;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                aria-pressed={active}
                className={cn(
                  "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {Icon && <Icon className="size-3" />}
                <span>{f.label}</span>
                <span
                  className={cn(
                    "tabular-nums text-[10px]",
                    active ? "opacity-90" : "text-muted-foreground/75",
                  )}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("dash.searchPlaceholder")}
            aria-label={t("dash.searchPlaceholder")}
            className="h-9 pl-9 text-xs sm:text-sm"
          />
        </div>
      </div>

      {total > items.length && (
        <p className="mt-3 text-xs text-muted-foreground">
          {t("dash.recentOnly", { n: items.length })}
        </p>
      )}

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-border bg-card/60 px-6 py-10 text-center text-sm text-muted-foreground">
          {t("dash.noMatches")}
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {filtered.map((dream) => (
            <DreamCard
              key={dream.id}
              id={dream.id}
              title={dream.title}
              date={dream.date}
              lens={dream.lens}
              provider={dream.provider}
              summary={dream.summary}
              mood={dream.mood}
              positivity={dream.positivity}
              vividness={dream.vividness}
              themes={dream.themes}
              favorite={dream.favorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
