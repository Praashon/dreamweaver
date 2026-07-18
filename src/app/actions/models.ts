"use server";

import { getFreeModels } from "@/lib/ai/openrouter-models";

export type FreeModelsResult = {
  models: { id: string; name: string; contextLength: number }[];
  /** true when the live scan failed and a static fallback list is shown */
  stale: boolean;
  scannedAt: string;
};

export async function scanFreeModels(
  forceRefresh = false,
): Promise<FreeModelsResult> {
  const { models, stale, fetchedAt } = await getFreeModels(forceRefresh);
  return {
    models: models.map((m) => ({
      id: m.id,
      name: m.name,
      contextLength: m.contextLength,
    })),
    stale,
    scannedAt: fetchedAt ? new Date(fetchedAt).toISOString() : "",
  };
}
