import type { Article } from "./schemas";

/**
 * News articles for Brickstar Games.
 *
 * Articles are sorted by publishedAt date (newest first).
 * Drafts with published: false are automatically excluded from the public site.
 */
export const articles: Article[] = [
  {
    id: "luma-engine-1-0-beta-release-date",
    slug: "luma-engine-1-0-beta-release-date",
    title: "Luma Engine 1.0 Beta Target Release Window Set for April 1, 2027",
    summary:
      "Brickstar Games announces the projected release timeline for the first public beta of Luma Engine 1.0, introducing modern C++ architecture, Vulkan-based rendering, and our visual node material editor.",
    body: `We are excited to share an important milestone in our technology roadmap: the first beta version of Luma Engine 1.0 is projected to launch on April 1st, 2027.

Luma Engine has been engineered from the ground up by Brickstar Games as our in-house, next-generation game engine technology. Built around a high-performance modern C++ core and a low-overhead Vulkan rendering architecture, Luma is designed to deliver both computational efficiency and rapid creative iteration for contemporary game development.

### Key Milestones for Beta 1.0

The initial 1.0 Beta release will feature core subsystems currently undergoing rigorous internal testing:

1. Vulkan Rendering Pipeline: Modern low-overhead graphics pipeline supporting PBR (Physically-Based Rendering), dynamic directional lighting, and physical atmospheric scattering (Rayleigh and Mie scattering models with real-time exposure controls).
2. Visual Node-Based Material Editor: A fully integrated shader graph editor that enables developers and technical artists to author complex surface materials using visual node networks, instant PBR sphere previews, and live parameter tuning.
3. Embedded Lua Scripting: High-level gameplay scripting integrated seamlessly with the high-performance C++ engine core, offering rapid prototyping and hot-reloading capabilities.
4. Hierarchical 3D Viewport & Asset Pipeline: Real-time scene outliner, mesh LOD management (including LOD0 high-density assets), and a native content browser for texture, mesh, and material management.

### The Road to April 2027

Between now and the April 1, 2027 beta window, our studio will continue dogfooding Luma Engine on our own in-development game projects. This co-development approach guarantees that engine tools, performance optimizations, and editor workflows are battle-tested against real game production requirements.

We will provide ongoing progress updates, deep-dive architectural breakdowns, and preview demonstrations as we approach the beta release. Stay tuned to the Brickstar Games news feed for future developments.`,
    publishedAt: "2026-11-22",
    author: "Brickstar Studio Team",
    tags: ["Luma Engine", "Announcements", "Beta 1.0", "Technology"],
    coverImage: "/images/luma/luma-material-editor.png",
    coverAlt: "Luma Engine Node-Based Material Editor and Viewport",
    published: true,
  },
];
