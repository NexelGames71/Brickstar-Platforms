# UI component specification

## Design direction
Brickstar Games is a cinematic, credible game studio; Luma Engine may have a stronger orange-and-dark product identity. Prefer near-black/charcoal surfaces, legible neutral text, restrained warm orange for interactive emphasis. Introduce light backgrounds only when beneficial. Avoid heavy gradients everywhere, excessive animation, tiny type, and low-contrast UI.

## Suggested tokens (adjust after design review)
- `--bg`: #101114; `--surface`: #191b20; `--surface-raised`: #22252b
- `--text`: #f5f5f6; `--text-muted`: #b8bbc3; `--border`: #34373e
- `--accent`: #f28c28; `--accent-hover`: #ffa448
- Semantic success/warning/error colors with WCAG contrast validation.

## Components
- `SiteHeader`: logo, primary navigation, mobile drawer, keyboard behavior.
- `SiteFooter`: navigation, copyright based on actual current year, social links only if provided.
- `Button`, `TextLink`, `IconButton`: states, variants, accessible labels.
- `Container`, `Section`, `SectionHeading`: consistent responsive layout.
- `GameCard`, `FeatureCard`, `ArticleCard`: typed data; image fallback.
- `SearchField`: real search callback/index only; hide until functional.
- `Media`: responsive images, captions, meaningful alt text, optimized loading.
- `StatusTag`: honest development/release statuses.
- `EmptyState`, `ErrorState`, `LoadingState`: accessible feedback.

## Shared behavior
Semantic HTML; visible focus; logical tab order; Escape closes overlays; body scroll lock for mobile drawer; 44px-friendly tap targets; reduced-motion respect; avoid layout shifts; no decorative inert controls.

## Future cross-site reuse
Separate brand-specific theme tokens from neutral primitives. Expose components through stable imports. Extract to a shared package only when a second real app exists and compatibility requirements are known.
