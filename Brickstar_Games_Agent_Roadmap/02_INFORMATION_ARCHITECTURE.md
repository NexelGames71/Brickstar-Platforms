# Information architecture and page specifications

## Top-level navigation
- Home `/`
- Games `/games`
- Technology `/technology`
- News `/news` (hide until content exists if appropriate)
- About `/about`
- Contact `/contact`

## Home sections
1. Brand/navigation with concise studio positioning.
2. Hero: studio-led statement and primary CTA to games, secondary CTA to technology.
3. Featured games: real published entries only; otherwise an honest 'Projects in development' treatment if owner-approved.
4. Technology: introduce Luma Engine as a Brickstar product; distinguish engine site from studio site.
5. News: real updates only.
6. Studio mission and footer.

## Games
Filterable cards only if sufficient actual game entries exist. Data schema: id, slug, title, summary, status, genre?, platforms?, cover?, screenshots?, trailer?, releaseDate?, storeLinks?, featured, published. Never invent entries. Detail page optional for available content.

## Technology
Present verified facts about Luma Engine: C++ core, Vulkan rendering direction, Lua scripting, material editor, and in-development status as approved by owner. Do not imply public release or production readiness. Link to external engine domain only after confirmation.

## About
Studio mission, real team/company details if supplied, and development focus. No invented location, founding date, biographies or headcount.

## Contact
Use confirmed contact email or owner-approved form with spam protection, rate limiting, validation, consent, delivery and privacy handling. Never create a form that silently discards submissions.

## News
Repository-backed published articles with dates, author attribution only when supplied, summaries, article body, canonical metadata, draft exclusion.

## Empty states
Missing content must not produce broken UI. Use honest labels or omit optional sections. Placeholder media must be clearly marked during development and removed or approved before launch.
