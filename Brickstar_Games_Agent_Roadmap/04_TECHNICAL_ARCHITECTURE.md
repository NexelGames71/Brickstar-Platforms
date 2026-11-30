# Technical architecture and boundaries

## Recommended greenfield stack
Next.js App Router, React, TypeScript (strict), Tailwind CSS, ESLint, Prettier, Vitest/Testing Library and Playwright. Existing repository conventions take priority if suitable. Explain deviations in ADRs.

## Suggested structure
```
apps/brickstar-web/        # only if workspace/monorepo is warranted
src/app/                   # routes, layouts, metadata, error pages
src/components/ui/         # neutral primitives
src/components/layout/     # site shell
src/components/sections/   # editorial page sections
src/content/               # validated content
src/lib/                   # helpers and URL configuration
src/styles/                # tokens/global styles
public/                    # approved assets
docs/                      # implementation, API, operations
```
A single-app root is acceptable initially; do not restructure an existing repo gratuitously.

## Domains and cross-site links
Brickstar studio site is independent of future `lumaengine.com`, `docs.lumaengine.com`, and `marketplace.lumaengine.com`. Treat all domain examples as proposals, not verified ownership. Use centralized environment/config-based external URLs; ensure safe URL validation and accessible external-link labeling. Shared account login is future scope; do not attempt cross-domain cookie sharing.

## Security and privacy
Avoid exposing secrets in client bundles. Validate any external input server-side. Apply rate limits and anti-abuse to any contact endpoint. Use least-privilege deploy credentials. Only add analytics after consent/privacy requirements are established. Keep dependencies current and check licenses for media/fonts.

## Performance
Prefer server-rendered static content, minimal client JS, responsive images, local/font optimization when licensed, lazy loading for below-fold media, no heavy animation libraries unless justified. Target good Core Web Vitals and document measured results.
