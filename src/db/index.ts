import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export { schema };

export type Db = NeonHttpDatabase<typeof schema>;

let cachedDb: Db | undefined;

export function createDb(signal?: AbortSignal): Db {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set see .env.example");
  }
  return drizzle(neon(databaseUrl, { fetchOptions: { signal } }), { schema });
}

export function getDb(): Db {
  if (!cachedDb) {
    cachedDb = createDb();
  }
  return cachedDb;
}

export const db: Db = new Proxy({} as Db, {
  get(_target, prop) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
