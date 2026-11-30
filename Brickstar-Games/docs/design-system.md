# Design System & Semantic Tokens

## 1. Visual Identity Direction

Brickstar Games uses a **dark-first, cinematic aesthetic**:
- Deep charcoal/near-black backgrounds (`#101114`)
- Subtle layered surface elevations (`#191b20`, `#22252b`)
- High-contrast, legible neutral text (`#f5f5f6`, `#b8bbc3`)
- Restrained warm industrial orange accent (`#f28c28`) for interactive highlights
- Zero unnecessary gradients or noisy textures

## 2. Token Inventory

### Surface & Canvas
- `--bg`: `#101114` (Page background)
- `--surface`: `#191b20` (Cards, panels, footers)
- `--surface-raised`: `#22252b` (Elevated modals, hover states, chips)
- `--border`: `#34373e` (Subtle boundary borders)

### Typography & Neutrals
- `--text`: `#f5f5f6` (Primary high-contrast headings & body text)
- `--text-muted`: `#b8bbc3` (Secondary descriptions, metadata, subtitles)
- Contrast ratio: Passes WCAG AAA requirements (> 7:1) on dark surfaces.

### Accents & Semantics
- `--accent`: `#f28c28` (Interactive brand orange)
- `--accent-hover`: `#ffa448` (Hover state)
- `--accent-muted`: `rgba(242, 140, 40, 0.15)` (Subtle tint backgrounds)
- `--success`: `#34d399` (Released badges)
- `--warning`: `#fbbf24` (Placeholder/legal notices)
- `--error`: `#f87171` (Form validation & error banners)

### Radius & Spacing
- `--radius-sm`: `0.375rem` (6px)
- `--radius-md`: `0.5rem` (8px)
- `--radius-lg`: `0.75rem` (12px)
- `--radius-xl`: `1rem` (16px)

## 3. Accessibility Guarantees

- **Visible Focus**: Dedicated `:focus-visible` styling (`outline: 2px solid var(--accent)`) with 2px offset.
- **Skip Link**: Top-anchored accessible skip link (`#main-content`) for keyboard-only screen reader navigation.
- **Minimum Tap Targets**: 44px minimum touch targets (`min-h-[44px] min-w-[44px]`) on interactive buttons and navigation links.
- **Reduced Motion**: Honored via `@media (prefers-reduced-motion: reduce)` disabling all transitions and animation durations.
- **Screen Reader Announcements**: Form error messages and empty state banners use appropriate `role="alert"` and `role="status"`.
