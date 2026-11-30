# UI Components Specification

Reusable UI components located at `src/components/ui/index.tsx`.

---

## 1. Button

Standard interactive push button.

### Props
- `variant`: `"primary"` | `"secondary"` | `"ghost"` (default: `"primary"`)
- `size`: `"sm"` | `"md"` | `"lg"` (default: `"md"`)
- Standard HTML button attributes (`disabled`, `onClick`, `type`, etc.)

### Usage
```tsx
import { Button } from "@/components/ui";

<Button variant="primary" onClick={handleClick}>
  Confirm Action
</Button>
```

---

## 2. LinkButton

Anchor element styled identically to Button for seamless navigation.

### Props
- `href`: Destination URL
- `variant`: `"primary"` | `"secondary"` | `"ghost"`
- `size`: `"sm"` | `"md"` | `"lg"`
- `external`: boolean (Appends `target="_blank"`, `rel="noopener noreferrer"`, and screen-reader indicator)

### Usage
```tsx
import { LinkButton } from "@/components/ui";

<LinkButton href="/games" variant="primary">
  Explore Games
</LinkButton>
```

---

## 3. Container

Layout container maintaining responsive max-width boundaries and horizontal padding.

### Props
- `size`: `"narrow"` (max-w-3xl) | `"default"` (max-w-6xl) | `"wide"` (max-w-7xl)
- `as`: React Element Type (`div`, `section`, `main`, etc.)

---

## 4. Section

Top-level page section with responsive vertical rhythm and configurable surface background.

### Props
- `bg`: `"default"` (dark background) | `"surface"` | `"raised"`

---

## 5. SectionHeading

Editorial heading block with title and optional subtitle.

### Props
- `title`: string
- `subtitle`?: string
- `align`?: `"left"` | `"center"`

---

## 6. Card

Surface-raised card container with subtle borders and optional elevation hover animation.

### Props
- `hover`?: boolean (Enables transform and accent-border highlights on hover)

---

## 7. Badge

Inline status tag for release states, categories, and tags.

### Props
- `variant`?: `"default"` | `"accent"` | `"success"` | `"warning"`

---

## 8. EmptyState

Accessible fallback state when dynamic content collections are empty.

### Props
- `title`: string
- `description`?: string
- Carries `role="status"` for screen readers.
