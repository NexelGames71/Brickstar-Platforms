# Phased implementation roadmap

## Phase 0 — Repository audit and requirements
Inspect project structure, package manager, dependencies, conventions, CI, existing design assets and branding. Inventory actual studio content. Record assumptions and missing inputs. Propose implementation plan and changed-file boundaries. **Gate:** audit and decisions documented; no destructive edits.

## Phase 1 — App foundation
Use existing framework where sensible. For a greenfield project, default to Next.js App Router + TypeScript + React, Tailwind CSS, and accessible component primitives. Set strict typing, lint, formatting, environment variable schema, basic test setup, and route conventions. Prepare a workspace that can later become a monorepo without prematurely creating empty applications. **Gate:** install, lint, typecheck, build, smoke test.

## Phase 2 — Design system
Define semantic tokens for surfaces, text, borders, accent, spacing, typography, radius, shadows, motion and breakpoints. Dark-first studio visual identity with accessible contrast and restrained orange accents; do not copy Unity's site or blindly replicate the Luma editor. Build accessible Button, Link, Container, Section, Heading, Card, Badge, Input, SearchField, Dialog/Drawer, Breadcrumb and Navigation components as needed. Include focus-visible, keyboard and reduced-motion behavior. **Gate:** component tests, responsive checks and visual review.

## Phase 3 — Shared shell and navigation
Implement header, desktop navigation, mobile menu, footer, legal links, brand lockup, skip-to-content and active-route state. Navigation should distinguish Studio, Games, Technology (Luma Engine), News and About. External Luma URLs must be configurable and only published when confirmed. Search should work on actual site content or be explicitly deferred; never ship a fake search field. **Gate:** keyboard and mobile navigation, link checks.

## Phase 4 — Homepage
Hero clearly describes Brickstar as a game studio and technology creator; editorial feature panels for Games and Luma Engine; latest updates if real content exists; company introduction; clear calls to action. Avoid stock claims or fabricated metrics. Use provided media only if licensed and authorized. Gracefully omit empty sections. **Gate:** desktop/mobile visual QA, LCP/image optimization, accessibility review.

## Phase 5 — Core pages
Create `/games` (data-driven index and optional game detail routes), `/technology` (Luma Engine overview and external site link when confirmed), `/about`, `/news` (listing and article pages when content exists), `/contact` (real configured contact method, otherwise honest alternative), `/privacy` and `/terms` only with owner-approved legal copy. Provide not-found and error pages. Do not invent product information. **Gate:** route, content, metadata and link tests.

## Phase 6 — Content architecture
Implement typed content schemas for games, articles, feature cards, media and navigation. Start with repository-based content (MDX or typed JSON/TS) unless CMS is explicitly requested. Support draft/published status, slugs, SEO metadata, timestamps, image alt text and optional external links. Provide a clear guide for adding a game or article. **Gate:** validation rejects malformed entries and draft content does not appear publicly.

## Phase 7 — Discoverability and quality
Per-page titles/descriptions, Open Graph, canonical URLs once confirmed, sitemap, robots, structured data only where factually appropriate, accessible semantic landmarks, responsive images, font loading, error handling, basic security headers and dependency checks. No trackers or cookie banners unless actual tracking requires them. **Gate:** Lighthouse or equivalent documented audit; fix critical findings.

## Phase 8 — Testing and deployment readiness
Unit tests for content and components; integration tests for navigation and routes; Playwright smoke tests for desktop/mobile; keyboard accessibility checks; production build and preview; broken-link checks; security review. Provide CI workflow and hosting-agnostic deployment guide with optional recommended hosting. Do not deploy without approval. **Gate:** all required checks pass or phase marked BLOCKED with evidence.

## Phase 9 — Handoff and future expansion
Document component API, tokens, route map, content workflows, environment variables, deployment, known limitations and roadmap. Define future extraction strategy for `packages/ui`, `packages/design-tokens`, and shared navigation when Luma apps are actually created. No empty marketplace/account apps. Provide branch/commit summary and merge checklist. **Gate:** independent developer can install, run, edit content and build from documentation.

## Future phases — NOT IN CURRENT SCOPE
Luma Engine site, docs site, marketplace, community, shared identity, cross-site search, account portal, analytics and commerce. Design interfaces now only where they reduce future migration cost; do not build speculative backend infrastructure.
