# Luma Engine Website

Dedicated product website for Luma Engine, independent from the Brickstar Games corporate website.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment

Copy `.env.example` to `.env.local` and configure independent ecosystem URLs only after they are confirmed:

- `NEXT_PUBLIC_DOCS_URL`
- `NEXT_PUBLIC_MARKETPLACE_URL`
- `NEXT_PUBLIC_COMMUNITY_URL`
- `NEXT_PUBLIC_BRICKSTAR_URL`
- `NEXT_PUBLIC_SITE_URL`

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run typecheck` — strict TypeScript
- `npm run test` — Vitest
- `npm run check` — typecheck, lint, and build
