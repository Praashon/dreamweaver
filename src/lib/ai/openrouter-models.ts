import { withDeadline } from "./deadline";

export type FreeModel = {
  id: string;
  name: string;
  contextLength: number;
  supportsJson: boolean;
};

type ScanResult = { models: FreeModel[]; stale: boolean; fetchedAt: number };

// A maintained router replaces a static list of models that may be retired.
export const FREE_ROUTER: FreeModel = {
  id: "openrouter/free",
  name: "Automatic free model selection",
  contextLength: 0,
  supportsJson: true,
};
const SCAN_TTL_MS = 10 * 60 * 1000;
const RETRY_SCAN_MS = 30_000;
const COOLDOWN_MS = 5 * 60 * 1000;
let cache: ScanResult | null = null;
let nextScanAt = 0;
let inflight: Promise<ScanResult> | null = null;
const unhealthyUntil = new Map<string, number>();

export function markModelUnavailable(id: string) {
  unhealthyUntil.set(id, Date.now() + COOLDOWN_MS);
}

export function markModelHealthy(id: string) {
  unhealthyUntil.delete(id);
}

type OpenRouterModel = {
  id?: string;
  name?: string;
  context_length?: number;
  architecture?: { output_modalities?: string[] };
  pricing?: { prompt?: string; completion?: string; request?: string };
  supported_parameters?: string[];
};

function isFreeTextModel(m: OpenRouterModel): boolean {
  // Trust current pricing, not a suffix alone. Exclude image-only models.
  return Boolean(
    m.id &&
    m.pricing?.prompt != null &&
    m.pricing?.completion != null &&
    Number(m.pricing.prompt) === 0 &&
    Number(m.pricing.completion) === 0 &&
    Number(m.pricing.request ?? 0) === 0 &&
    (!m.architecture?.output_modalities ||
      m.architecture.output_modalities.includes("text")),
  );
}

async function scan(): Promise<ScanResult> {
  try {
    const models = await withDeadline(async (signal) => {
      const res = await fetch("https://openrouter.ai/api/v1/models", {
        headers: { accept: "application/json" },
        signal,
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Catalog unavailable (${res.status})`);
      const data = (await res.json()) as { data?: OpenRouterModel[] };
      const listed = (data.data ?? [])
        .filter(isFreeTextModel)
        .filter((m) => m.id !== FREE_ROUTER.id)
        .map<FreeModel>((m) => ({
          id: m.id!,
          name: m.name ?? m.id!,
          contextLength: m.context_length ?? 0,
          supportsJson: Boolean(
            m.supported_parameters?.includes("response_format"),
          ),
        }))
        .sort(
          (a, b) =>
            Number(b.supportsJson) - Number(a.supportsJson) ||
            a.id.localeCompare(b.id),
        );
      return [FREE_ROUTER, ...listed];
    }, 4000);
    nextScanAt = Date.now() + SCAN_TTL_MS;
    return { models, stale: false, fetchedAt: Date.now() };
  } catch {
    nextScanAt = Date.now() + RETRY_SCAN_MS;
    // Preserve the last successful catalog during an outage.
    return {
      models: cache?.models ?? [FREE_ROUTER],
      stale: true,
      fetchedAt: cache?.fetchedAt ?? 0,
    };
  }
}

export async function getFreeModels(forceRefresh = false): Promise<ScanResult> {
  if (!forceRefresh && cache && Date.now() < nextScanAt) return cache;
  if (!inflight) {
    inflight = scan()
      .then((result) => (cache = result))
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export async function getCandidateModels(
  userModel?: string | null,
): Promise<{ candidates: FreeModel[]; stale: boolean }> {
  const { models, stale } = await getFreeModels();
  const now = Date.now();
  for (const [id, until] of unhealthyUntil)
    if (until <= now) unhealthyUntil.delete(id);
  const available = models.filter((m) => !unhealthyUntil.has(m.id));
  const picked = available.find((m) => m.id === userModel);
  const candidates = picked
    ? [picked, ...available.filter((m) => m.id !== picked.id)]
    : available;
  return { candidates: candidates.slice(0, 3), stale };
}

export async function defaultFreeModelId(): Promise<string> {
  return FREE_ROUTER.id;
}
