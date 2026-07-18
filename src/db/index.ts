import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set see .env.example");
}

export { schema };

export function createDb(signal?: AbortSignal) {
  return drizzle(neon(databaseUrl!, { fetchOptions: { signal } }), { schema });
}

export const db = createDb();

export type Db = typeof db;
