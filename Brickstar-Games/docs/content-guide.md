# Content Authoring Guide

All studio content is managed as typed structured data in TypeScript to ensure strict compile-time validation.

---

## 1. Adding a Game

Open `src/content/games.ts` and add a new entry conforming to the `Game` schema:

```typescript
import type { Game } from "./schemas";

export const games: Game[] = [
  {
    id: "project-nova",
    slug: "project-nova",
    title: "Project Nova",
    summary: "An atmospheric sci-fi survival game built using the Luma Engine.",
    status: "in-development", // "released" | "early-access" | "in-development" | "announced"
    genre: "Survival / Adventure",
    platforms: ["PC", "Steam"],
    coverImage: "/images/games/nova-cover.png",
    coverAlt: "Key artwork showing a spaceship over a rocky moon",
    featured: true,           // Featured on the homepage
    published: true,          // Set to false to hide as a draft
  },
];
```

### Draft Management
Entries with `published: false` are **never rendered on the public website** and are excluded from site indices, filters, and sitemaps.

---

## 2. Adding a News Article

Open `src/content/articles.ts` and add an article:

```typescript
import type { Article } from "./schemas";

export const articles: Article[] = [
  {
    id: "welcome-brickstar",
    slug: "welcome-brickstar",
    title: "Introducing Brickstar Games and Luma Engine",
    summary: "A behind-the-scenes look at our mission and game development technology.",
    body: `Full article content written here...

Supports multiple paragraphs and editorial updates.`,
    publishedAt: "2026-11-22",
    author: "Brickstar Team",
    tags: ["Studio", "Technology", "Announcements"],
    published: true, // false to keep as internal draft
  },
];
```

---

## 3. Media Assets

Store approved public assets in `public/images/`:
- Logos: `public/images/logo-512.png`, `public/images/logo-1024.png`
- Banners: `public/images/banner.png`
- Game covers: `public/images/games/<slug>-cover.png`
- Always specify meaningful `alt` text for images to maintain WCAG accessibility.
