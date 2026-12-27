import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { dreams } from "@/db/schema";
import { requireUser } from "@/lib/auth/guard";
import { groundScripture } from "@/lib/ai/normalize";
import { PROVIDER_META } from "@/lib/ai/provider-meta";
import { DreamReveal } from "@/components/dream/dream-reveal";
import { DreamActions } from "@/components/dream/dream-actions";
import { getT } from "@/lib/i18n/server";
import { readingFor, titleFor } from "@/lib/i18n/reading";
import { ReadingTranslator } from "@/components/dream/reading-translator";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("meta.reading") };
}

// Reads the session cookie, so it must render per request.
export const dynamic = "force-dynamic";
// Translating a saved reading on first view calls the AI provider.
export const maxDuration = 90;

export default async function DreamRevealPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { locale } = await getT();
  const { id } = await params;

  const rows = await db
    .select()
    .from(dreams)
    .where(and(eq(dreams.id, id), eq(dreams.userId, user.id)))
    .limit(1);

  const dream = rows[0];
  if (!dream) notFound();

  const meta = PROVIDER_META[
    dream.provider as keyof typeof PROVIDER_META
  ];

  const view = readingFor(locale, dream.interpretation, dream.translations);

  return (
    <div className="mx-auto max-w-4xl">
      {!view.translated && <ReadingTranslator dreamId={dream.id} />}
      <DreamReveal
        dream={{
          id: dream.id,
          title: titleFor(dream.title, dream.interpretation, view.interpretation),
          description: dream.description,
          interpretation: groundScripture(
            view.interpretation,
            dream.interpretation,
            locale,
          ),
        }}
        providerLabel={meta?.label ?? dream.provider}
        model={dream.model}
      />
      <DreamActions
        dreamId={dream.id}
        initialFavorite={dream.favorite}
        description={dream.description}
      />
    </div>
  );
}
