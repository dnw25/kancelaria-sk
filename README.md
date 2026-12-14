# Kancelaria Adwokacka Adwokat Kamil Skórski

Website, booking and admin panel. Next.js 16 (App Router), Supabase, Vercel.
Design: `docs/design-spec.md`. Plan: `docs/implementation-plan.md`.

## Setup

```
npm install
cp .env.example .env.local   # fill in the Supabase keys
npm run dev
```

## Checks

```
npm run guard      # no "notary" wording anywhere (see spec §0)
npm run lint
npm run typecheck
npm test           # Vitest
npm run build
npm run e2e        # Playwright, after a build
```

Set `PW_CHROMIUM_PATH` to use an already installed Chromium for `npm run e2e`.
