# Architecture Decision Records (ADRs)

## ADR-001: Next.js App Router Greenfield Stack
- **Context**: The studio requires an SEO-friendly, high-performance website with typed content and accessible components.
- **Decision**: Adopt Next.js 16 with App Router, TypeScript strict mode, and Tailwind CSS v4.
- **Consequences**: Enables static pre-rendering, automatic image optimization via `next/image`, and clear separation between server and client components.

## ADR-002: Typed In-Repository Content vs CMS
- **Context**: Content inventory is nascent. A third-party headless CMS would introduce maintenance overhead and unnecessary secrets.
- **Decision**: Implement repository-based typed data structures (`src/content/`).
- **Consequences**: Zero external dependencies; instant compile-time validation; easy migration to headless CMS in future phases if editorial team scales.

## ADR-003: Restrained Brand Identity & Independent Positioning
- **Context**: Brickstar develops games AND technology (Luma Engine). It must not be confused with a pure Luma Engine site.
- **Decision**: Position Brickstar Games prominently as a game development studio with cinematic dark visuals and warm industrial orange accents (`#f28c28`), while featuring Luma Engine as an in-house technology initiative.
- **Consequences**: Clear corporate identity without subordinating the game studio to the engine.

## ADR-004: Anti-Abuse on Contact Form
- **Context**: Public contact form requires protection against bot flooding.
- **Decision**: Implement server-side rate limiting and dual-stage (client & server) input validation on `/api/contact`.
