"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Languages, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { translateDream } from "@/app/actions/dreams";
import { useT } from "@/lib/i18n/client";

/**
 * Shown above a saved reading that is still in another language. Translates it
 * once, then refreshes the page so the reading itself is swapped in.
 */
export function ReadingTranslator({ dreamId }: { dreamId: string }) {
  const t = useT();
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    setError(null);
    try {
      const result = await translateDream(dreamId);
      if (result.ok) router.refresh();
      else setError(result.error ?? t("reveal.translateFail"));
    } catch {
      setError(t("reveal.translateFail"));
    }
  }, [dreamId, router, t]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void run();
  }, [run]);

  return (
    <div
      role="status"
      className="mx-auto mb-6 flex max-w-xl items-center justify-center gap-3 rounded-lg border border-border bg-muted px-4 py-3 text-sm text-muted-foreground"
    >
      {error ? (
        <>
          <Languages className="size-4 shrink-0" />
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={() => void run()}>
            {t("reveal.translateRetry")}
          </Button>
        </>
      ) : (
        <>
          <Loader2 className="size-4 shrink-0 animate-spin" />
          <span>{t("reveal.translating")}</span>
        </>
      )}
    </div>
  );
}
