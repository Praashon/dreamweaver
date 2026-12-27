# Dreamweaver

A full-stack dream journal and interpretation web application built with Next.js, Drizzle ORM, Neon Postgres, and Neon Auth. Record dreams, receive structured multi-part readings through either modern psychology or classical Hindu Svapna Shastra, and maintain a searchable personal journal in English or Nepali.

---

## Overview

Dreamweaver provides a private space to document dreams shortly after waking and examine them through two distinct interpretive lenses:

1. **General Reading**: Focuses on modern psychology, recurring themes, emotional tone, and practical reflection.
2. **Hindu / Sanatan Shastra (Svapna Shastra)**: Interprets imagery through classical scriptural traditions, including the Vedas, Upanishads, Puranas, and traditional texts such as the Nirnaya Sindhu. Readings note whether motifs are traditionally regarded as auspicious, inauspicious, or mixed, include Devanagari shlokas with sources and translations, and present traditional remedies (pariharas) in a calm, non-alarmist tone.

---

## Core Capabilities

- **Structured Interpretations**: Generates a title, concise summary, multi-paragraph analysis, symbol breakdowns, emotional intensity profiles, vividness and mood meters, and practical guidance.
- **Pluggable AI Providers (BYOK)**: Supports Google Gemini, Anthropic Claude, and OpenRouter (including automatic free-model discovery and fallback routing). User-supplied API keys are encrypted at rest with AES-256-GCM before storage.
- **Managed Authentication**: Powered by Neon Auth (Managed Better Auth), supporting email and password sign-up/sign-in, one-time email verification codes, optional magic links, and Google OAuth.
- **Personal Dream Journal**: Filterable dashboard with favourites, positivity and vividness averages, top recurring themes, and individual reading pages.
- **Bilingual Interface (English and Nepali)**: Full UI localization with server-side cookie persistence and on-demand translation of saved readings.
- **SSR-Safe Theming**: Cookie-backed light and dark themes rendered directly on the server with zero flash on load.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling & Motion | Tailwind CSS v4, GSAP, Lucide Icons, Sonner |
| Database & ORM | Neon Postgres, Drizzle ORM, Drizzle Kit |
| Authentication | Neon Auth (Managed Better Auth) |
| Validation & Crypto | Zod, Node.js `crypto` (AES-256-GCM) |
| Package Manager | pnpm |

---

## Project Structure

```text
src/
  app/
    (app)/             # Authenticated routes: /dream, /dream/[id], /dashboard, /settings
    (auth)/            # Authentication routes: /sign-in, /auth/callback
    actions/           # Server Actions for dreams, settings, and OpenRouter model scans
    api/               # Route Handlers for Neon Auth proxy and dream interpretation
  components/
    dream/             # Dream entry form, lens chooser, reading reveal, journal cards
    layout/            # Header, footer, SSR theme provider, language toggle
    motion/            # Viewport reveal animations
    settings/          # BYOK API key and model manager
    ui/                # Flat-theme primitives (Button, Card, Input, Portaled Select)
  db/                  # Lazy Neon HTTP client and Drizzle schema (public + neon_auth)
  lib/
    ai/                # Provider routing, deadlines, normalization, prompts, translation
    auth/              # Lazy Neon Auth server/client wrappers, guards, redirect validation
    i18n/              # English and Nepali dictionaries, server/client locale helpers
    crypto.ts          # AES-256-GCM encryption for stored API keys
    validation.ts      # Zod input schemas
  proxy.ts             # Next.js 16 route protection middleware
tests/                 # Unit tests for AI routing, auth redirects/proxy, key encryption, and i18n
```

---

## Local Development

### Prerequisites

- Node.js 22 or newer
- pnpm (`corepack enable` or install globally)
- A Neon Postgres project with Neon Auth enabled

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Copy the example environment file and populate your values:

```bash
cp .env.example .env.local
```

Alternatively, link and provision Neon directly with the Neon CLI:

```bash
neon login
neon init --services postgres,auth
neon deploy
```

`neon deploy` enables Managed Better Auth on the active branch and writes `DATABASE_URL` and `NEON_AUTH_BASE_URL` into `.env.local`. You still need to supply `NEON_AUTH_COOKIE_SECRET` (at least 32 characters) and `KEY_VAULT_SECRET`.

### 3. Push the Database Schema

```bash
pnpm db:push
```

### 4. Run the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon Postgres connection string for Drizzle and runtime queries. |
| `NEON_AUTH_BASE_URL` | Yes | Branch-specific Neon Auth endpoint (found under Project > Branch > Auth > Configuration > Auth URL). |
| `NEON_AUTH_COOKIE_SECRET` | Yes | Random secret (minimum 32 characters) used to sign cached Neon Auth session cookies. |
| `KEY_VAULT_SECRET` | Yes | Master secret used to derive the AES-256-GCM key for encrypting stored user API keys. Falls back to `BETTER_AUTH_SECRET` when unset. |
| `BETTER_AUTH_SECRET` | Existing deployments | Previous encryption secret. Keep its value unchanged so API keys saved before `KEY_VAULT_SECRET` was added stay readable. |
| `BETTER_AUTH_URL` | Optional | Canonical app origin for metadata URLs. Defaults to `VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_URL`, or `http://localhost:3000`. |
| `NEXT_PUBLIC_NEON_AUTH_MAGIC_LINK_ENABLED` | Optional | Set to `"true"` to show magic-link sign-in alongside password and email OTP options. |
| `GEMINI_API_KEY` | Optional | Fallback Google Gemini key used when a user has not saved a personal key. |
| `ANTHROPIC_API_KEY` | Optional | Fallback Anthropic Claude key used when a user has not saved a personal key. |
| `OPENROUTER_API_KEY` | Optional | Fallback OpenRouter key used when a user has not saved a personal key. |

---

## Scripts and Verification

```bash
# Typecheck
npx tsc --noEmit

# Lint
pnpm lint

# Production build
pnpm build

# Run unit tests
pnpm --allow-build=esbuild dlx tsx --test tests/*.test.ts

# Drizzle Studio
pnpm db:studio
```

---

## Deploying to Vercel

This repository is configured for direct GitHub-to-Vercel continuous deployment:

1. Import the GitHub repository in the Vercel Dashboard. Vercel automatically detects Next.js and `pnpm` from `pnpm-lock.yaml`.
2. Add the required environment variables from the table above (`DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `KEY_VAULT_SECRET`, and any optional fallback AI keys) in **Project Settings > Environment Variables**.
3. Add your production Vercel domain to your Neon Auth branch's trusted domains (Neon Console > Auth > Configuration > Trusted Domains, or via `neon neon-auth domain add <your-domain>`).
4. Push to `main`. Vercel builds and deploys every push automatically.

---

## Disclaimer

Dreamweaver readings are intended for personal reflection and cultural exploration. They do not constitute medical, psychological, legal, or financial advice.
