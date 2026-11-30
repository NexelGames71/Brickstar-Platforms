# Brickstar Games — Studio Website

The official standalone game-development studio website for **Brickstar Games**.

Brickstar Games develops and publishes original game titles and builds foundational game-making technology, including the **Luma Engine**.

---

## Prerequisites

- **Node.js**: v20 or higher (v24 LTS recommended)
- **npm**: v10 or higher

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Description | Default |
|---|---|---|
| `CONTACT_EMAIL` | Destination email for studio contact inquiries | `gamesbrickstar@gmail.com` |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL of the website | `http://localhost:3000` |
| `NEXT_PUBLIC_LUMA_ENGINE_URL` | External landing page for Luma Engine (leave empty if unlaunched) | `""` |
| `NEXT_PUBLIC_LUMA_DOCS_URL` | Documentation portal URL | `""` |
| `NEXT_PUBLIC_LUMA_MARKETPLACE_URL` | Marketplace portal URL | `""` |

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

---

## Available Scripts

- `npm run dev`: Starts Next.js development server
- `npm run build`: Builds the production bundle
- `npm run start`: Runs the production build
- `npm run lint`: Runs ESLint checks
- `npm run typecheck`: Runs strict TypeScript compilation checks (`tsc --noEmit`)
- `npm run test`: Executes unit and integration test suite with Vitest
- `npm run check`: Runs typecheck, lint, and build in sequence

---

## Documentation

Comprehensive project documentation is available in [`docs/`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs):

- [`docs/architecture.md`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs/architecture.md): Technical architecture, framework rationale, route map, boundaries.
- [`docs/design-system.md`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs/design-system.md): Color tokens, typography, surfaces, accessibility guarantees.
- [`docs/components.md`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs/components.md): UI component specifications, variants, props, and constraints.
- [`docs/content-guide.md`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs/content-guide.md): Guide for managing games, news articles, and media assets.
- [`docs/deployment.md`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs/deployment.md): Production hosting, environment configuration, and rollback strategies.
- [`docs/security-privacy.md`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs/security-privacy.md): Anti-abuse, rate limiting, and zero-tracking privacy policy.
- [`docs/decisions.md`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs/decisions.md): Architecture Decision Records (ADRs).
- [`docs/implementation-log.md`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs/implementation-log.md): Phased execution record and phase gate outcomes.
- [`docs/test-results.md`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs/test-results.md): Test execution commands, gate reports, and remediation logs.
- [`docs/handoff.md`](file:///d:/Brickstar%20Platforms/Brickstar-Games/docs/handoff.md): Delivery summary, git branch details, and merge checklist.
