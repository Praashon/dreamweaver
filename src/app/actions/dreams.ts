"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { sql } from "drizzle-orm";
import { dreams, userPrefs } from "@/db/schema";
import { requireUser } from "@/lib/auth/guard";
import { getT } from "@/lib/i18n/server";
import { detectReadingLocale } from "@/lib/i18n/reading";
import { MissingKeyError, resolveApiKey } from "@/lib/ai/providers";
import { PROVIDER_META } from "@/lib/ai/provider-meta";
import { InterpretationError } from "@/lib/ai/generate";
import { translateReading } from "@/lib/ai/translate-reading";
import { withDeadline } from "@/lib/ai/deadline";
import { toAiProvider } from "@/lib/types";

export async function toggleFavorite(dreamId: string): Promise<{
  ok: boolean;
  favorite?: boolean;
  error?: string;
}> {
  const user = await requireUser();
  const rows = await db
    .select({ favorite: dreams.favorite })
    .from(dreams)
    .where(and(eq(dreams.id, dreamId), eq(dreams.userId, user.id)))
    .limit(1);

  if (!rows[0]) return { ok: false, error: (await getT()).t("err.dreamNotFound") };

  const favorite = !rows[0].favorite;
  await db
    .update(dreams)
    .set({ favorite })
    .where(and(eq(dreams.id, dreamId), eq(dreams.userId, user.id)));

  revalidatePath("/dashboard");
  revalidatePath(`/dream/${dreamId}`);
  return { ok: true, favorite };
}

export async function deleteDream(dreamId: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  const user = await requireUser();
  const deleted = await db
    .delete(dreams)
    .returning({ id: dreams.id })
    .where(and(eq(dreams.id, dreamId), eq(dreams.userId, user.id)));

  if (!deleted[0]) return { ok: false, error: (await getT()).t("err.dreamNotFound") };

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteAllDreams(): Promise<{
  ok: boolean;
  deleted?: number;
  error?: string;
}> {
  const user = await requireUser();
  const deleted = await db
    .delete(dreams)
    .where(eq(dreams.userId, user.id))
    .returning({ id: dreams.id });

  revalidatePath("/dashboard");
  return { ok: true, deleted: deleted.length };
}

/**
 * Translate a saved reading into the visitor's current language and keep it,
 * so each reading is translated at most once per language.
 */
export async function translateDream(dreamId: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  const user = await requireUser();
  const { t, locale } = await getT();
  const [dream] = await db
    .select()
    .from(dreams)
    .where(and(eq(dreams.id, dreamId), eq(dreams.userId, user.id)))
    .limit(1);
  if (!dream) return { ok: false, error: t("err.dreamNotFound") };
  if (detectReadingLocale(dream.interpretation) === locale || dream.translations[locale])
    return { ok: true };

  const [prefs] = await db
    .select()
    .from(userPrefs)
    .where(eq(userPrefs.userId, user.id))
    .limit(1);
  const provider = toAiProvider(prefs?.aiProvider ?? dream.provider);
  try {
    const apiKey = await resolveApiKey(db, user.id, provider);
    const { interpretation } = await withDeadline(
      (signal) =>
        translateReading({
          apiKey,
          provider,
          model: (prefs?.aiProvider === provider && prefs.aiModel) || undefined,
          reading: dream.interpretation,
          target: locale,
          signal,
        }),
      80_000,
    );
    await db
      .update(dreams)
      .set({
        translations: sql`${dreams.translations} || ${JSON.stringify({ [locale]: interpretation })}::jsonb`,
      })
      .where(and(eq(dreams.id, dreamId), eq(dreams.userId, user.id)));
  } catch (error) {
    if (error instanceof MissingKeyError)
      return {
        ok: false,
        error: t("err.noKey", { provider: PROVIDER_META[provider].label }),
      };
    if (error instanceof InterpretationError)
      return { ok: false, error: error.message };
    return { ok: false, error: t("reveal.translateFail") };
  }
  revalidatePath("/dashboard");
  revalidatePath(`/dream/${dreamId}`);
  return { ok: true };
}
