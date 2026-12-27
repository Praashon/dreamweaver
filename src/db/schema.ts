import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  jsonb,
  pgEnum,
  pgSchema,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { DreamInterpretation, DreamTheme } from "@/lib/types";
import type { ReadingTranslations } from "@/lib/i18n/reading";

/** Managed Better Auth tables (read-only from the app's perspective). */
export const neonAuth = pgSchema("neon_auth");

/** The Neon Auth user table, used for FK references from app tables. */
export const authUsers = neonAuth.table("user", {
  id: uuid("id").primaryKey(),
  name: text("name"),
  email: text("email"),
  emailVerified: boolean("emailVerified"),
  image: text("image"),
  createdAt: timestamp("createdAt", { withTimezone: true }),
  updatedAt: timestamp("updatedAt", { withTimezone: true }),
});

export const aiProviderEnum = pgEnum("ai_provider", [
  "gemini",
  // Retired in the app. Kept because Postgres cannot drop an enum value in place.
  "claude",
  "openrouter",
  "groq",
]);

export const dreamLensEnum = pgEnum("dream_lens", ["general", "hindu"]);

// ───────────────────────────── Dream tables ────────────────────────────────

export const dreams = pgTable(
  "dreams",
  {
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    interpretedAt: timestamp("interpreted_at").notNull().defaultNow(),
    provider: aiProviderEnum("provider").notNull(),
    model: text("model").notNull(),
    lens: dreamLensEnum("lens").notNull().default("general"),
    interpretation: jsonb("interpretation")
      .$type<DreamInterpretation>()
      .notNull(),
    /** The reading in other languages, filled in the first time it is viewed. */
    translations: jsonb("translations")
      .$type<ReadingTranslations>()
      .notNull()
      .default({}),
    favorite: boolean("favorite").notNull().default(false),
  },
  (table) => [
    index("dreams_user_idx").on(table.userId),
    index("dreams_interpreted_at_idx").on(table.interpretedAt),
  ]
);

export const userAiKeys = pgTable(
  "user_ai_keys",
  {
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    provider: aiProviderEnum("provider").notNull(),
    encryptedKey: text("encrypted_key").notNull(),
    keyHint: text("key_hint").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("user_ai_keys_user_provider_idx").on(
      table.userId,
      table.provider
    ),
  ]
);

/** Per-user app preferences (default AI provider and model). */
export const userPrefs = pgTable("user_prefs", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  aiProvider: aiProviderEnum("ai_provider").default("gemini"),
  aiModel: text("ai_model"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ────────────────────────────── Relations ──────────────────────────────────

export const dreamsRelations = relations(dreams, ({ one }) => ({
  user: one(authUsers, { fields: [dreams.userId], references: [authUsers.id] }),
}));

export const userAiKeysRelations = relations(userAiKeys, ({ one }) => ({
  user: one(authUsers, {
    fields: [userAiKeys.userId],
    references: [authUsers.id],
  }),
}));

export const userPrefsRelations = relations(userPrefs, ({ one }) => ({
  user: one(authUsers, {
    fields: [userPrefs.userId],
    references: [authUsers.id],
  }),
}));

/** Lightweight stats row used on the dashboard. */
export type DreamStat = {
  total: number;
  avgPositivity: number;
  avgVividness: number;
  topTheme: DreamTheme | null;
  streakDays: number;
  symbolsSeen: number;
};

export const dreamStatsExpression = {
  total: sql<number>`count(*)`,
  avgPositivity: sql<number>`coalesce(avg((${dreams.interpretation} -> 'mood' ->> 'positivity')::numeric), 0)`,
  avgVividness: sql<number>`coalesce(avg((${dreams.interpretation} ->> 'vividness')::numeric), 0)`,
};
