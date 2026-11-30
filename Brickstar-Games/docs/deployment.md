# Deployment and Hosting Guide

## 1. Build Verification

Before attempting any deployment, confirm that the production build succeeds locally:

```bash
npm run check
```

This executes:
1. `npm run typecheck` (tsc with no errors)
2. `npm run lint` (ESLint 9)
3. `npm run build` (Next.js production build)

## 2. Environment Configuration

Set the following variables on the target hosting platform:

```ini
CONTACT_EMAIL=gamesbrickstar@gmail.com
NEXT_PUBLIC_SITE_URL=https://brickstargames.com
NEXT_PUBLIC_LUMA_ENGINE_URL=
NEXT_PUBLIC_LUMA_DOCS_URL=
NEXT_PUBLIC_LUMA_MARKETPLACE_URL=
```

## 3. Hosting Providers

The codebase is hosting-agnostic and runs on any standard Next.js-compatible environment:

- **Vercel**: Zero-configuration deployment (connect GitHub repo).
- **AWS Amplify / CloudFront + SSR**: Node.js runtime.
- **Docker / Self-Hosted**: Run `npm run build && npm run start`.

## 4. Rollback Plan

- If a deployment introduces regressions, roll back immediately to the previous immutable deployment artifact or Git release tag.
- Check build logs for environment variable mismatches or missing static assets.
