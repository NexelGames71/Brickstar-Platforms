# Luma Marketplace development roadmap

Work in the standalone repository at `D:\Luma Marketplace`. At the November 20, 2026 browsing milestone, the implementation is on disk and the repository has no commits.

**Next milestone — identity and publisher onboarding.** The public journey from the homepage through Wayfinder Scout to Luma Lab is working. Start the next milestone with sign-in, verification callback, session refresh and logout against disposable Supabase accounts, then connect the existing publisher application RPC.

[Original product specification](MASTER_SPEC.txt) · [Storage](STORAGE.md) · [Asset formats](ASSET_FORMATS.md) · [Previews](PREVIEWS.md) · [Demo data and files](DEMO_ASSETS.md)

## Local restart

Use PowerShell in the marketplace repository. Dependencies have been installed. Use Node 22.13+ and the repository-pinned pnpm version.

```powershell
Set-Location -LiteralPath 'D:\Luma Marketplace'
git status --short --branch
pnpm install --frozen-lockfile
$env:LUMA_DEMO_CATALOG = '1'
pnpm dev
```

The demo repository starts an in-memory PostgreSQL instance using PGlite, applies the SQL migrations and reads the optional four-item catalog seed. Its rows are disposable. The downloadable sample files live outside the public web directory. Seeded listings have no verified delivery variants. For the connected environment, unset the demo flag and configure the Supabase URL and publishable key in `apps/web/.env.local`. Set `APP_ORIGIN` to the actual browser origin. Use root `.env` for migration and worker credentials, guided by `.env.example` and the storage guide.

## Implementation inventory

| Area | Present in the checkout | Next acceptance check |
| --- | --- | --- |
| Foundation | Independent pnpm workspace, strict TypeScript, Next App Router, Tailwind, ESLint, Vitest, Playwright, migration runner and environment template | Automate the local checks in CI. |
| Public web | Home, Discover, Categories, asset details and creator storefronts, local artwork/fonts, responsive theme, search, filters, sorting, grid/list views and loading/error components | Complete help and policy destinations and audit keyboard navigation. |
| Identity and database | Three SQL migrations, RLS, user roles, publisher profiles, protected RPCs, server cookie client and session refresh proxy | Run migrations on disposable Supabase. Wire registration, verification callback, sign-in, recovery, logout, account preferences and onboarding. Check role isolation with two accounts. |
| Catalog | Indexed PostgreSQL search RPC, published detail lookup, approved creator profiles and scoped listings, category/software metadata and opt-in demonstration seed | Complete remaining filters, discovery feeds and multi-page testing with real records. |
| Uploads and validation | Direct multipart R2 flows, quota/ownership checks, quarantine, checksums, BullMQ worker, isolated scanner service and upload manager | Configure R2 CORS and private bucket, Redis and scanner. Verify upload, cancellation, retry, checksum failure, quarantine and successful release end to end. |
| Previews | Asset detail viewer with original GLB/poster, camera/material controls, resource checks and separate OBJ conversion utility | Run container conversion and implement moderated promotion plus screenshot/video ingestion. |
| Publisher Studio | Publisher application/draft RPCs, approval transitions, release-note/version workflow, upload and release components | Build protected Studio screens. Embed UploadManager for drafts and ReleaseManager for published products. Test version updates while the previous release stays available. |
| Commerce and library | Transactional free-claim RPC, order/entitlement/license snapshots, cart and wishlist tables, authorized signed download endpoint, payment-provider interface | Build cart, claim, order/receipt and library routes. Test duplicate claims, version selection, license retention, unauthorized downloads and expiry. |
| Community and administration | Reviews, collections, follows, reports, notifications and audit tables. Staff RPCs and release/scan operation components | Build user-facing controls and protected admin pages. Embed ReleaseReviewQueue and StorageOperations. Exercise owner/customer/moderator boundaries. |
| Operations | Scoped SQL, storage and viewer regression suites, scanner Compose configuration and preview Dockerfile | Complete CI, OpenAPI contract, deployment and rollback instructions, backups/restore drill, logging, ingress body/rate limits and dependency/security review. |
| Native integration | Deferred by product owner | Requires separate approval after the standalone website meets acceptance criteria. |

## Browsing milestone verification

- `pnpm typecheck`, `pnpm test` (30 tests) and `pnpm build` passed. `pnpm lint` completed with two anonymous-default-export warnings in the PostCSS and ESLint configuration.
- `pnpm e2e --workers=2` passed eight checks in headless Chrome at 1440×900 and 390×844. The suite covers navigation from home to asset to creator, WebGL loading, screenshot fallback and retry, cover-only listings, seeded search, empty results and HTTP 404 responses. Use `pnpm exec playwright install chromium` or set `QA_BROWSER` to a local Chromium executable. The suite uses port 3100 and the anonymous PGlite demo catalog.
- A production server with Supabase configuration unset showed the catalog-unavailable state on the homepage and a retryable error on detail and creator routes, even with the demo flag set.
- Hosted Supabase Auth and RLS, the publisher-to-download journey, Docker, Redis and R2 operations still require connected acceptance testing.

## Release gates and decisions

1. Keep the engine repository outside this workstream. The marketplace root, dependencies, Git history and future deployment belong in the sibling project.
2. Keep paid third-party checkout disabled. Polar's acceptable-use policy prohibits the proposed resale/revenue-share marketplace. A supported provider and approved seller onboarding, splits, payouts, jurisdictions, refund handling and signed/idempotent webhook design are prerequisites. [Polar policy](https://polar.sh/legal/acceptable-use-policy)
3. Keep files quarantined if scanning or validation is unavailable. Published derivatives and private originals use separate delivery paths. Demonstration artwork and fixture rows do not establish a verified asset.
4. Run the complete website acceptance suite against staging infrastructure with explicitly configured credentials. Review legal, license and refund text before launch.

## Follow-up sequence

1. Completed the public browsing journey and added browser regression coverage for both viewport sizes.
2. Wire identity and publisher onboarding. Verify sign-in, session refresh, logout, recovery and server-enforced role checks.
3. Connect Studio, reviews and admin moderation to the existing storage services. Validate one clean file and one rejected file using a disposable bucket.
4. Wire free claims, the licensed library and per-variant delivery. Record a reproducible Playwright journey for publisher, moderator and buyer.
5. Finish remaining discovery/community/account features and operations from the master specification. Update this roadmap with exact commands, results and outstanding external blockers at each milestone.

