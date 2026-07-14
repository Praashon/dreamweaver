import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

// Next.js uses .env.local; drizzle-kit runs outside Next, so load it manually.
config({ path: ".env.local" });
config({ path: ".env" });

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
