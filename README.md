# Brickstar Platforms

Independent websites and services for Brickstar Games and the Luma ecosystem.

## Projects

| Project | Location | Purpose |
|---|---|---|
| Brickstar Games | `Brickstar-Games/` | Corporate studio website |
| Luma Engine | `Luma-Engine/` | Engine product website |
| Luma Docs | `Luma-Docs/` | Engine documentation portal |
| Luma Marketplace | `Luma-Marketplace/` | Marketplace web app and workspace |
| Luma Accounts | `Luma-Accounts/` | Reserved for future account services |
| Luma Community | `Luma-Community/` | Reserved for future community services |

The websites are separate applications and are configured as separate Vercel projects. Vercel build roots are set to each app directory; the marketplace uses its pnpm workspace root.

## Local development

Run each app from its project folder:

```powershell
cd Brickstar-Games
npm install
npm run dev
```

```powershell
cd Luma-Engine
npm install
npm run dev
```

```powershell
cd Luma-Docs
npm install
npm run dev
```

```powershell
cd Luma-Marketplace
pnpm install
pnpm dev
```

Each project documents its own setup and environment variables. Copy the relevant `.env.example` to a local `.env.local` as needed. Never commit `.env.local`, credentials, or deployment tokens.

## Deployment

Vercel project links and build settings are initialized for the four web applications. Connect the GitHub repository to the corresponding Vercel projects to enable Git-based deployments. No production deployment has been triggered as part of this setup.

Vercel project names:

- `brickstar-games`
- `luma-engine`
- `luma-docs`
- `luma-marketplace`
