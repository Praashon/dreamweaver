import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { userPrefs } from "@/db/schema";
import { requireUser } from "@/lib/auth/guard";
import { PROVIDER_META } from "@/lib/ai/provider-meta";
import type { AiProvider } from "@/lib/types";
import { DreamForm } from "@/components/dream/dream-form";
import { Card, CardContent } from "@/components/ui/card";
import { getT } from "@/lib/i18n/server";
import { renderRich } from "@/lib/i18n/rich";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("meta.interpret") };
}

// Reads the session cookie, so it must render per request.
export const dynamic = "force-dynamic";

export default async function DreamPage() {
  const { t, locale } = await getT();
  const user = await requireUser("/dream");

  const prefsRows = await db
    .select()
    .from(userPrefs)
    .where(eq(userPrefs.userId, user.id))
    .limit(1);
  const provider = (prefsRows[0]?.aiProvider ?? "gemini") as AiProvider;
  const meta = PROVIDER_META[provider];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {t("dream.kicker")}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("dream.title")}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t("dream.body")}
        </p>
      </div>

      <div className="mt-8">
        <DreamForm providerLabel={meta.label} />
      </div>

      <Card className="mt-6 border-dashed">
        <CardContent className="flex items-start gap-3 p-5 text-sm text-muted-foreground">
          <KeyRound className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            {renderRich(locale, "dream.engine", {
              provider: <span className="text-foreground">{meta.label}</span>,
              settings: (
                <Link
                  href="/settings"
                  className="font-medium text-primary hover:underline"
                >
                  {t("nav.settings")}
                </Link>
              ),
            })}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
