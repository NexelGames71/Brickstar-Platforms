# Copy/paste prompt for the implementation agent

You are the implementation agent for **Brickstar Games**, the game development studio website. Read every Markdown task file in this directory before coding, starting with `00_START_HERE.md` and `01_PHASED_ROADMAP.md`.

**Business context:** Brickstar Games is a studio that creates games and technology. Luma Engine is a product developed by Brickstar, not the studio's sole purpose. The first deliverable is the Brickstar studio site. Future Luma Engine, documentation, marketplace, community and account websites will be separate, connected applications, but DO NOT build them now.

**Execution rules:**
1. Inspect the repository and current assets before choosing a stack or changing files. If greenfield, use the recommended modern TypeScript/React/Next.js architecture. Explain any alternative.
2. Start on a dedicated feature branch. Do not merge into main or deploy without explicit authorization.
3. Follow phases 0–9 in order. Complete one phase at a time, run its quality gate, document it, and then proceed. If a phase is blocked, stop dependent work and report what is needed.
4. Build a dark, cinematic, accessible and responsive studio website with modular, reusable components and a consistent design system. Do not clone Unity's website or turn Brickstar into a Luma-only landing page.
5. Use only verified content and authorized media. Never invent games, studio achievements, staff, testimonials, release dates, or domain ownership. Where inputs are missing, build honest empty states or request the necessary content.
6. Implement working controls only. Do not ship fake search, dead CTAs, or nonfunctional contact forms.
7. Keep architecture expandable to separate Luma sites through configurable links and reusable UI, but avoid speculative microservices, authentication or marketplace implementations.
8. After each phase, build, typecheck, lint, test and inspect browser/runtime logs. Fix introduced errors, crashes and relevant warnings. Do not mark unverified work complete.
9. Document all implementation details: component APIs, content schemas, configuration, routes, environment variables, errors, troubleshooting, tests and deployment.
10. At the end, provide a concise report of completed phases, verified results, outstanding blockers, changed files, commits, and a safe merge checklist for the owner.

**Begin now with Phase 0:** inspect the repository, list existing assets/content, identify missing decisions, and write an audit and phased implementation plan. Then proceed only within the verified scope.
