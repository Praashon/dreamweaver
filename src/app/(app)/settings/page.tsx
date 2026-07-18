import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/guard";
import { getSettingsState } from "@/app/actions/settings";
import { scanFreeModels } from "@/app/actions/models";
import { SettingsManager } from "@/components/settings/settings-manager";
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
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {t("settings.kicker")}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("settings.title")}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t("settings.body")}
        </p>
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
