# Reelf

**Put yourself in any reel.**

Browser-based tool that puts your face into any short video. Upload a photo (or generate an AI avatar), provide a source video (upload, TikTok/Instagram URL, or Trending shelf), and get an HD result in minutes.

## Build phases (see PRD §21)

| Phase | Status | Description |
|-------|--------|-------------|
| 1 | ✅ | Prove Pixverse swap via CLI script |
| 2 | ✅ | Full pipeline — downloader, R2, job runner, watermark stub |
| 3 | ✅ | Avatar generation (Nano Banana Pro) |
| 4 | ✅ | Home UI — hero, input cards, avatar modal, trending |
| 5 | ⬜ | Supabase Auth + RLS (isolated phase) |
| 6 | ⬜ | Stripe + quotas |
| 7 | ⬜ | i18n + analytics |
| 8 | ⬜ | PWA polish |

## Quick start

```bash
npm install
cp .env.example .env.local
# Add FAL_KEY from https://fal.ai
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Phase 1 — Prove the engine

Before building the UI, validate Pixverse swap works with your API key:

```bash
npm run prove:swap
```

Uses public fal sample URLs by default. Expect 2–5 minutes for completion.

## Environment

**Read [docs/SECRETS-AND-ENV.md](docs/SECRETS-AND-ENV.md) before adding any key.**

- All secrets go in `.env.local` (gitignored). Never paste raw keys into chat — set them locally and say e.g. "FAL_KEY is set".
- Secrets are server-only (`process.env` in API routes / lib). Never prefix a secret with `NEXT_PUBLIC_`.
- Production keys go in Vercel Environment Variables, not in deployed files.

Minimum for local dev:

- `FAL_KEY` — fal.ai API key (Pixverse Swap + Nano Banana Pro)
- `DEV_USER_ID` — hardcoded user until auth (default provided)

Optional (phase 2+ production):

- R2 credentials for video storage
- Inngest keys for durable job runner
- Supabase / Stripe (phases 5–6)

## Architecture

```
Browser → Next.js API routes → Inngest job runner
                                    ├── Video downloader (URL)
                                    ├── R2 storage
                                    ├── Pixverse Swap (fal.ai)
                                    └── ffmpeg watermark (free tier)
```

Provider abstractions: `FaceSwapProvider`, `AvatarProvider` — vendors swappable.

Auth uses `getUserId()` helper — returns hardcoded dev user until phase 5.

## Scripts

- `npm run dev` — Next.js dev server
- `npm run prove:swap` — Phase 1 engine proof
- `npm run inngest:dev` — Inngest dev server (when configured)

## License

Private — David
