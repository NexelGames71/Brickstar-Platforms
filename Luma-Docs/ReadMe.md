# Luma Engine Documentation

Independent documentation portal for Luma Engine. This app is separate from both the Luma Engine product website and the Brickstar Games corporate website.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3002.

## Configuration

Copy `.env.example` to `.env.local` to set:

- `NEXT_PUBLIC_SITE_URL`: canonical URL for this documentation site.
- `NEXT_PUBLIC_ENGINE_URL`: optional URL for the Luma Engine product site.

## Available checks

- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Content

Documentation content is maintained in `src/content/docs.ts`. Public availability and feature status are identified carefully; planned and prototype work is not represented as released functionality.
