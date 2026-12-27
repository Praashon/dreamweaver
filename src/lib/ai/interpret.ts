import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { withDeadline } from "./deadline";
import { createDb } from "@/db";
import { userPrefs } from "@/db/schema";
import { toAiProvider } from "@/lib/types";
import { interpretSchemaFor } from "@/lib/validation";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/translate";
import { interpretAndSaveDream, InterpretationError } from "./engine";
import type { InterpretFailure } from "./errors";

export type InterpretResult =
  | { ok: true; dreamId: string; failoverNotice: string | null }
  | InterpretFailure;

export async function interpretForUser(
  userId: string,
  input: unknown,
  signal: AbortSignal,
  locale: Locale = DEFAULT_LOCALE,
): Promise<InterpretResult> {
  const t = createT(locale);
  const parsed = interpretSchemaFor(t).safeParse(input);
  if (!parsed.success)
    throw new InterpretationError(
      parsed.error.issues[0]?.message ?? t("err.invalidDream"),
      400,
      "invalid_input",
    );
  signal.throwIfAborted();
  const database = createDb(signal);
  const [prefs] = await database
    .select()
    .from(userPrefs)
    .where(eq(userPrefs.userId, userId))
    .limit(1);
  const provider = toAiProvider(prefs?.aiProvider);
  // A retired provider's model means nothing to the one replacing it.
  const savedModel = prefs?.aiProvider === provider ? prefs.aiModel : null;
  const result = await interpretAndSaveDream({
    ...parsed.data,
    locale,
    userId,
    provider,
    model: savedModel ?? undefined,
    database,
    signal,
  });

  if (provider === "openrouter" && result.preferenceModel !== savedModel) {
    try {
      await withDeadline(
        async (preferenceSignal) => {
          const preferenceDb = createDb(preferenceSignal);
          if (prefs) {
            // Do not overwrite a model the user changed while generation was running.
            await preferenceDb
              .update(userPrefs)
              .set({ aiModel: result.preferenceModel, updatedAt: new Date() })
              .where(
                and(
                  eq(userPrefs.userId, userId),
                  eq(userPrefs.aiProvider, provider),
                  savedModel === null
                    ? isNull(userPrefs.aiModel)
                    : eq(userPrefs.aiModel, savedModel),
                ),
              );
          } else {
            await preferenceDb
              .insert(userPrefs)
              .values({
                userId,
                aiProvider: provider,
                aiModel: result.preferenceModel,
              })
              .onConflictDoNothing({ target: userPrefs.userId });
          }
        },
        2000,
        signal,
      );
    } catch {
      // The dream is already saved. Preference maintenance must not hide it.
      console.warn("Dream saved, but updating the preferred model failed.");
    }
  }
  revalidatePath("/dashboard");
  revalidatePath("/settings");
  revalidatePath("/dream");
  return {
    ok: true,
    dreamId: result.id,
    failoverNotice: result.failoverNotice,
  };
}
