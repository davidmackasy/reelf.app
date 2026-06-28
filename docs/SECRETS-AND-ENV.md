# Secrets & Environment Variables

> Baked into the Reelf build doc. Follow from commit one.

## Rules (non-negotiable)

1. **All API keys live in `.env.local`** on your machine. Production keys go in **Vercel → Environment Variables**, not in deployed files.
2. **`.env*` is gitignored** (except `.env.example`). Create `.env.local` before adding any key. If a key ever hits git history, rotate it immediately — deletion is not enough.
3. **Read secrets only via `process.env` on the server** — API routes (`src/app/api/...`), server actions, Inngest workers, and CLI scripts (`scripts/`). Never in client components.
4. **Never hardcode a key** in source, config, tests, or comments.
5. **Never use `NEXT_PUBLIC_` on a secret.** That prefix bundles the value into the browser. Anyone can read it.

### Safe to expose (browser / `NEXT_PUBLIC_`)

| Variable | Why it's public |
|----------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL; RLS protects data |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key; RLS protects data |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (designed for client) |

### Server-only (never `NEXT_PUBLIC_`)

| Variable | Used for |
|----------|----------|
| `FAL_KEY` | Pixverse Swap + Nano Banana Pro (both via fal.ai) |
| `R2_ACCOUNT_ID` | Cloudflare R2 |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side DB bypass (phase 5+) |
| `INNGEST_EVENT_KEY` | Job runner |
| `INNGEST_SIGNING_KEY` | Job runner webhook verification |
| `STRIPE_SECRET_KEY` | Checkout, Portal, webhooks |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signature |
| `VIDEO_DOWNLOADER_API_KEY` | Apify/RapidAPI (when wired) |

## Request flow (keys stay on the server)

```
Browser (client component)
  → fetch("/api/jobs", …)          // no keys
  → API route (server)
      → lib/providers/* (server)   // process.env.FAL_KEY
      → fal.ai / Stripe / R2
```

Phase 1 proof script (`npm run prove:swap`) runs in Node (terminal), not the browser — same rule: reads `FAL_KEY` from `.env.local` only.

## Handing keys to the agent

- **Preferred:** Paste values into `.env.local` yourself, then tell the agent the **variable name** only (e.g. "FAL_KEY is set").
- **If you paste a key in chat:** Treat it as burned. Rotate/regenerate in the provider dashboard after the session.
- **Better:** Use a temporary/restricted key for development.

## `.env.local` template

Copy from `.env.example`:

```bash
cp .env.example .env.local
```

Fill in values locally. Minimum to prove the engine:

```env
FAL_KEY=           # from https://fal.ai/dashboard/keys
```

## Code locations (all server-side today)

| Secret | Read in |
|--------|---------|
| `FAL_KEY` | `src/lib/providers/face-swap/fal-pixverse.ts`, `src/lib/providers/avatar/fal-nano-banana.ts` |
| `R2_*` | `src/lib/storage/r2.ts` |
| `INNGEST_*` | `src/lib/inngest/client.ts` |
| `VIDEO_DOWNLOADER_API_KEY` | `src/lib/video/downloader.ts` |

Client components (`src/components/**`) call `/api/*` only — they never import provider modules or read `process.env` for secrets.

## Pre-commit checklist

- [ ] `.env.local` exists locally, is **not** staged
- [ ] `git status` shows no `.env*` files except `.env.example`
- [ ] No `NEXT_PUBLIC_` on any row in the server-only table above
- [ ] No raw keys in chat, commits, or screenshots
