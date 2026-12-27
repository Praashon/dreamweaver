"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { userAiKeys, userPrefs } from "@/db/schema";
import { encryptSecret, keyHint } from "@/lib/crypto";
import { serverKeyFor } from "@/lib/ai/providers";
import { requireUser } from "@/lib/auth/guard";
import { AI_PROVIDERS, toAiProvider, type AiProvider } from "@/lib/types";
import { deleteKeySchema, settingsSchemaFor } from "@/lib/validation";
import { getT } from "@/lib/i18n/server";

export type KeyState = {
  provider: AiProvider;
  hint: string;
  updatedAt: string;
  /** The server has a fallback key, so this works without the user's own. */
  hasServerKey: boolean;
};

export type SettingsState = {
  keys: KeyState[];
  defaultProvider: AiProvider;
  defaultModel: string | null;
};

async function ensurePrefs(userId: string) {
  await db
    .insert(userPrefs)
    .values({ userId })
    .onConflictDoNothing({ target: userPrefs.userId });
}

export async function getSettingsState(): Promise<SettingsState> {
  const user = await requireUser();
  const keyRows = await db
    .select()
    .from(userAiKeys)
    .where(eq(userAiKeys.userId, user.id));

  await ensurePrefs(user.id);
  const prefsRows = await db
    .select()
    .from(userPrefs)
    .where(eq(userPrefs.userId, user.id))
    .limit(1);
  const prefs = prefsRows[0];

  const keys: KeyState[] = AI_PROVIDERS.map((provider) => {
    const row = keyRows.find((r) => r.provider === provider);
    return {
      provider,
      hint: row?.keyHint ?? "",
      updatedAt: row?.updatedAt?.toISOString() ?? "",
      hasServerKey: Boolean(serverKeyFor(provider)),
    };
  });

  const defaultProvider = toAiProvider(prefs?.aiProvider);
  return {
    keys,
    defaultProvider,
    defaultModel: prefs?.aiProvider === defaultProvider ? prefs.aiModel : null,
  };
}

export async function saveApiKey(
  input: unknown
): Promise<{ ok: boolean; error?: string }> {
  const user = await requireUser();
  const { t } = await getT();
  const parsed = settingsSchemaFor(t).safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }
  const { provider, apiKey, model } = parsed.data;

  const encrypted = encryptSecret(apiKey);
  await db
    .insert(userAiKeys)
    .values({
      id: `key_${crypto.randomUUID()}`,
      userId: user.id,
      provider,
      encryptedKey: encrypted,
      keyHint: keyHint(apiKey),
    })
    .onConflictDoUpdate({
      target: [userAiKeys.userId, userAiKeys.provider],
      set: {
        encryptedKey: encrypted,
        keyHint: keyHint(apiKey),
        updatedAt: new Date(),
      },
    });

  await ensurePrefs(user.id);
  await db
    .update(userPrefs)
    .set({
      aiProvider: provider,
      aiModel: model ?? null,
      updatedAt: new Date(),
    })
    .where(eq(userPrefs.userId, user.id));

  revalidatePath("/settings");
  revalidatePath("/dream");
  return { ok: true };
}

export async function deleteApiKey(
  input: unknown
): Promise<{ ok: boolean; error?: string }> {
  const user = await requireUser();
  const parsed = deleteKeySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }
  await db
    .delete(userAiKeys)
    .where(
      and(
        eq(userAiKeys.userId, user.id),
        eq(userAiKeys.provider, parsed.data.provider)
      )
    );

  // If the deleted key was the active default, fall back to gemini
  const prefsRows = await db
    .select({ aiProvider: userPrefs.aiProvider })
    .from(userPrefs)
    .where(eq(userPrefs.userId, user.id))
    .limit(1);
  if (prefsRows[0]?.aiProvider === parsed.data.provider) {
    await db
      .update(userPrefs)
      .set({ aiProvider: "gemini", aiModel: null })
      .where(eq(userPrefs.userId, user.id));
  }

  revalidatePath("/settings");
  revalidatePath("/dream");
  return { ok: true };
}

export async function setDefaultProvider(input: {
  provider: AiProvider;
  model?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const user = await requireUser();
  if (!AI_PROVIDERS.includes(input.provider)) {
    return { ok: false, error: (await getT()).t("settings.unknownProvider") };
  }
  await ensurePrefs(user.id);
  await db
    .update(userPrefs)
    .set({
      aiProvider: input.provider,
      aiModel: input.model ?? null,
      updatedAt: new Date(),
    })
    .where(eq(userPrefs.userId, user.id));

  revalidatePath("/settings");
  revalidatePath("/dream");
  return { ok: true };
}
