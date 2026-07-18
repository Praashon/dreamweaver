import { nanoid } from "nanoid";
import { db, type Db } from "@/db";
import { dreams } from "@/db/schema";
import type { AiProvider, DreamLens } from "@/lib/types";
import { MissingKeyError, resolveApiKey } from "./providers";
import { PROVIDER_META } from "./provider-meta";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { translate } from "@/lib/i18n/translate";
import {
  generateInterpretation,
  InterpretationError,
  type Generation,
} from "./generate";

export { InterpretationError } from "./generate";
export const MAX_DREAM_CHARS = 4000;
export type InterpretOptions = {
  userId: string;
  description: string;
  title?: string;
  provider: AiProvider;
  model?: string;
  lens: DreamLens;
  locale?: Locale;
  signal?: AbortSignal;
  database?: Db;
};
export type InterpretOutcome = Generation & { id: string };

export async function interpretAndSaveDream(
  opts: InterpretOptions,
): Promise<InterpretOutcome> {
  const database = opts.database ?? db;
  let apiKey: string;
  try {
    apiKey = await resolveApiKey(database, opts.userId, opts.provider);
  } catch (error) {
    if (!(error instanceof MissingKeyError)) throw error;
    throw new InterpretationError(
      translate(opts.locale ?? DEFAULT_LOCALE, "err.noKey", {
        provider: PROVIDER_META[opts.provider].label,
      }),
      400,
      "no_key",
    );
  }
  const generated = await generateInterpretation({ ...opts, apiKey });
  opts.signal?.throwIfAborted();
  const id = `dream_${nanoid(20)}`;
  // Save once, outside the model retry loop. A DB failure must not regenerate a reading.
  await database.insert(dreams).values({
    id,
    userId: opts.userId,
    title: opts.title || generated.interpretation.title,
    description: opts.description,
    provider: opts.provider,
    model: generated.model,
    lens: opts.lens,
    interpretation: generated.interpretation,
  });
  return { ...generated, id };
}
