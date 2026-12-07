import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/guard";
import { getSettingsState } from "@/app/actions/settings";
import { scanFreeModels } from "@/app/actions/models";
import { SettingsManager } from "@/components/settings/settings-manager";
import { ThemedArtwork } from "@/components/ui/themed-artwork";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("meta.settings") };
}

// Reads the session cookie, so it must render per request.
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { t } = await getT();
  const user = await requireUser("/settings");
  const [state, freeModels] = await Promise.all([
    getSettingsState(),
    scanFreeModels(),
  ]);

  return (
    <div className="mx-auto max-w-4xl">
      {/* Theme-Adaptive Editorial Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-[0_20px_50px_-24px_var(--shadow-elevated)]">
        <ThemedArtwork
          lightSrc="/images/shastra-folio-light.svg"
          darkSrc="/images/shastra-folio.jpg"
          priority
          sizes="(max-width: 1024px) 100vw, 896px"
          className="opacity-45 dark:opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card/95 via-card/85 to-card/60" />

        <div className="relative p-6 sm:p-8">
          <p className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-primary">
            <span className="h-px w-5 bg-primary" aria-hidden="true" />
            {t("settings.kicker")}
          </p>
          <h1 className="font-display mt-2.5 text-3xl font-medium tracking-tight sm:text-4xl">
            {t("settings.title")}
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {t("settings.body")}
          </p>
        </div>
      </div>

      <SettingsManager
        key={JSON.stringify(state)}
        initialState={state}
        initialFreeModels={freeModels}
        defaultEmail={user.email ?? ""}
        displayName={user.name ?? ""}
      />
    </div>
  );
}
