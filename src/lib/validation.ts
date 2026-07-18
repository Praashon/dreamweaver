import { z } from "zod";
import { AI_PROVIDERS, DREAM_LENSES } from "@/lib/types";
import { createT, type TFunction } from "@/lib/i18n/translate";

export function interpretSchemaFor(t: TFunction) {
  return z.object({
    description: z
      .string()
      .trim()
      .min(20, t("err.dreamShort"))
      .max(4000, t("err.dreamLong")),
    title: z.string().trim().max(120).optional(),
    lens: z.enum(DREAM_LENSES).default("general"),
  });
}

export function settingsSchemaFor(t: TFunction) {
  return z.object({
    provider: z.enum(AI_PROVIDERS),
    apiKey: z
      .string()
      .trim()
      .min(10, t("settings.keyShort"))
      .max(300, t("settings.keyLong")),
    model: z.string().trim().max(120).optional(),
  });
}

export const deleteKeySchema = z.object({
  provider: z.enum(AI_PROVIDERS),
});

/** English defaults, for callers that have no locale. */
export const interpretSchema = interpretSchemaFor(createT("en"));
export const settingsSchema = settingsSchemaFor(createT("en"));

export type InterpretInput = z.infer<typeof interpretSchema>;
