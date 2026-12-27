import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

/**
 * AES-256-GCM encryption for user-supplied AI API keys (BYOK).
 * New keys use KEY_VAULT_SECRET. BETTER_AUTH_SECRET stays as a fallback so keys
 * saved before the split remain readable.
 */
function masterKeys(): Buffer[] {
  const secrets = [
    process.env.KEY_VAULT_SECRET,
    process.env.BETTER_AUTH_SECRET,
  ].filter((secret) => secret !== undefined && secret !== "");
  if (secrets.length === 0) {
    throw new Error("KEY_VAULT_SECRET is required to encrypt API keys");
  }
  return secrets.map((secret) =>
    createHash("sha256").update(`dreamweaver:v1:${secret}`).digest(),
  );
}

export function encryptSecret(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", masterKeys()[0], iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [iv, tag, encrypted].map((b) => b.toString("base64url")).join(".");
}

export function decryptSecret(payload: string): string {
  const [ivB64, tagB64, dataB64] = payload.split(".");
  if (!ivB64 || !tagB64 || !dataB64) {
    throw new Error("Malformed encrypted payload");
  }
  let failure: unknown;
  for (const key of masterKeys()) {
    try {
      const decipher = createDecipheriv(
        "aes-256-gcm",
        key,
        Buffer.from(ivB64, "base64url"),
      );
      decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
      return Buffer.concat([
        decipher.update(Buffer.from(dataB64, "base64url")),
        decipher.final(),
      ]).toString("utf8");
    } catch (error) {
      // A wrong secret fails GCM authentication, so try the next one.
      failure = error;
    }
  }
  throw failure;
}

/** "sk-...abcd1234" -> "abcd1234" style hint so users recognize their key. */
export function keyHint(key: string): string {
  const trimmed = key.trim();
  if (trimmed.length <= 8) return "••••";
  return `••••${trimmed.slice(-6)}`;
}
