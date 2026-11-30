# Technical Architecture

## 1. Overview & Stack

Brickstar Games is built as a modern, high-performance static/server web application using:
- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19
- **Type Safety**: TypeScript 5 (Strict Mode enabled)
- **Styling**: Tailwind CSS v4 + Semantic CSS Custom Properties
- **Testing**: Vitest + React Testing Library + JSDOM
- **Code Quality**: ESLint 9 + Prettier

## 2. Directory Structure

```
d:\Brickstar Platforms\Brickstar-Games\
├── .env.example              # Environment variables template
├── .env.local                # Local environment overrides
├── .gitignore                # Git exclusions
├── .prettierrc               # Code formatting rules
├── docs/                     # Full technical & operations documentation
├── public/                   # Static media
│   └── images/               # Official logos and banners
├── src/
│   ├── app/                  # Next.js App Router (pages, layouts, API)
│   │   ├── about/            # Studio info
│   │   ├── api/contact/      # Rate-limited contact submission handler
│   │   ├── contact/          # Interactive contact form
│   │   ├── games/            # Games showcase (data-driven)
│   │   ├── news/             # Studio updates list
│   │   │   └── [slug]/       # Dynamic static-rendered article page
│   │   ├── privacy/          # Privacy policy
│   │   ├── technology/       # Luma Engine showcase
│   │   ├── terms/            # Terms of service
│   │   ├── layout.tsx        # Global shell & SEO metadata
│   │   ├── page.tsx          # Homepage
│   │   ├── not-found.tsx     # 404 page
│   │   ├── error.tsx         # Global error boundary
│   │   ├── robots.ts         # Dynamic robots.txt
│   │   └── sitemap.ts        # Dynamic sitemap.xml
│   ├── components/
│   │   ├── layout/           # SiteHeader, SiteFooter
│   │   └── ui/               # Neutral, accessible primitives (Button, Card, Badge, etc.)
│   ├── content/              # Typed structured data (games, articles, schemas)
│   ├── lib/                  # Utilities & site configuration
│   └── test/                 # Test setup and test suites
└── vitest.config.ts          # Vitest configuration
```

## 3. Route Map

| Path | Purpose | Content Source |
|---|---|---|
| `/` | Homepage | Studio branding, featured games, tech highlight, latest news |
| `/games` | Game portfolio | Typed records in `src/content/games.ts` |
| `/technology` | Luma Engine overview | Verified engine details (C++, Vulkan, Lua) |
| `/news` | News listing | Articles in `src/content/articles.ts` |
| `/news/[slug]` | Article detail | Statically generated via `generateStaticParams` |
| `/about` | Studio mission | Verified studio information |
| `/contact` | Inquiries & messaging | Form posting to `/api/contact` |
| `/privacy` | Legal privacy copy | Configurable privacy disclosures |
| `/terms` | Legal terms copy | Terms of service |
| `/sitemap.xml` | Search crawler index | Generated dynamically |
| `/robots.txt` | Crawler directives | Disallows internal `/api/` |

## 4. Boundaries and Cross-Site Relations

Brickstar Games operates as the studio hub. Future companion properties are intentionally separated:
- **Luma Engine Landing**: Configured via `NEXT_PUBLIC_LUMA_ENGINE_URL` (rendered conditionally).
- **Luma Documentation**: Configured via `NEXT_PUBLIC_LUMA_DOCS_URL`.
- **Luma Marketplace**: Configured via `NEXT_PUBLIC_LUMA_MARKETPLACE_URL`.
- **No Shared Session Cookies**: No speculative backend microservices or cross-domain sessions are implemented.
