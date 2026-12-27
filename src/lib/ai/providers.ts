import { and, eq } from "drizzle-orm";
import type { db } from "@/db";
import { userAiKeys } from "@/db/schema";
import { decryptSecret } from "@/lib/crypto";
import type { AiProvider } from "@/lib/types";

type Db = typeof db;

/** The server-wide fallback key. Never send its value to the client. */
export function serverKeyFor(provider: AiProvider): string | undefined {
  const envMap: Record<AiProvider, string | undefined> = {
    gemini: process.env.GEMINI_API_KEY,
    claude: process.env.ANTHROPIC_API_KEY,
    openrouter: process.env.OPENROUTER_API_KEY,
  };
  return envMap[provider];
}

/**
 * Resolves the API key for a provider: user's encrypted BYOK key first,
 * then the server-wide env fallback.
 */
export async function resolveApiKey(
  database: Db,
  userId: string,
  provider: AiProvider
): Promise<string> {
  const rows = await database
    .select({ encryptedKey: userAiKeys.encryptedKey })
    .from(userAiKeys)
    .where(
      and(eq(userAiKeys.userId, userId), eq(userAiKeys.provider, provider))
    )
    .limit(1);

  if (rows[0]) {
    return decryptSecret(rows[0].encryptedKey);
  }

  const envKey = serverKeyFor(provider);
  if (!envKey) {
    throw new MissingKeyError(provider);
  }
  return envKey;
}

export class MissingKeyError extends Error {
  constructor(provider: AiProvider) {
    super(`No API key configured for ${provider}`);
    this.name = "MissingKeyError";
  }
}
