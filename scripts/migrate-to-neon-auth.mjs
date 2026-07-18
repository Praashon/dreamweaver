/**
 * One-time migration: copy users from the old public auth tables into the
 * Neon-managed neon_auth schema, then repoint app tables' foreign keys.
 *
 * The app previously ran with self-hosted Better Auth tables in `public`.
 * With Managed Better Auth (Neon Auth), users live in `neon_auth.user`.
 *
 * Usage:
 *   1. Run once to copy users and print the old -> new ID mapping:
 *        node scripts/migrate-to-neon-auth.mjs
 *   2. Re-run with the mapping to repoint dreams/keys:
 *        OLD_USER_ID=... NEW_USER_ID=... node scripts/migrate-to-neon-auth.mjs
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) throw new Error("DATABASE_URL missing");

const { neon } = await import("@neondatabase/serverless");
const sql = neon(DATABASE_URL);

async function rows(text) {
  const res = await sql.query(text);
  return Array.isArray(res) ? res : (res.rows ?? []);
}

async function exec(text) {
  const res = await sql.query(text);
  return Array.isArray(res) ? res : (res.rows ?? []);
}

console.log("== Step 1: users ==");
const oldUsers = await rows(
  "SELECT id, email, name, image FROM users ORDER BY created_at"
);
const idMap = new Map();

for (const u of oldUsers) {
  const email = u.email.toLowerCase();
  const existing = await rows(
    `SELECT id FROM neon_auth.user WHERE lower(email) = '${email.replace(/'/g, "''")}' LIMIT 1`
  );
  let newId;
  if (existing.length > 0) {
    newId = existing[0].id;
    console.log(`  ${email}: already exists (${newId})`);
  } else {
    newId = crypto.randomUUID();
    const name = (u.name ?? "Dreamer").replace(/'/g, "''");
    const image = u.image ? `'${u.image.replace(/'/g, "''")}'` : "NULL";
    await exec(
      `INSERT INTO neon_auth.user (id, email, "emailVerified", name, image, "createdAt", "updatedAt")
       VALUES ('${newId}', '${email.replace(/'/g, "''")}', true, '${name}', ${image}, now(), now())`
    );
    console.log(`  ${email}: created (${newId})`);
  }
  idMap.set(u.id, newId);
}

if (idMap.size === 0) {
  console.log("  No old users found. Nothing to migrate.");
}

console.log("== Step 2: foreign keys ==");
const OLD = process.env.OLD_USER_ID;
const NEW = process.env.NEW_USER_ID;
if (!OLD || !NEW) {
  console.log("  Pass OLD_USER_ID / NEW_USER_ID to repoint dreams and keys.");
  for (const [o, n] of idMap) console.log(`  ${o} -> ${n}`);
  process.exit(0);
}

try {
  await exec("BEGIN");
  await exec(`UPDATE dreams SET user_id = '${NEW}' WHERE user_id = '${OLD}'`);
  await exec(
    `UPDATE user_ai_keys SET user_id = '${NEW}' WHERE user_id = '${OLD}'`
  );
  await exec("COMMIT");
  console.log(`  Repointed dreams + user_ai_keys to ${NEW}.`);
} catch (e) {
  await exec("ROLLBACK");
  console.error("  Failed:", e.message);
  process.exit(1);
}
