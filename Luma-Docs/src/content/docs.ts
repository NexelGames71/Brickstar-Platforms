export interface DocSection {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  callout?: string;
}

export interface DocPage {
  slug: string;
  title: string;
  description: string;
  group: string;
  sections: DocSection[];
}

export const docPages: DocPage[] = [
  {
    slug: "overview",
    title: "Luma Engine documentation",
    description:
      "A home for technical guides, engine concepts, and development updates as Luma Engine takes shape.",
    group: "Start here",
    sections: [
      {
        id: "welcome",
        title: "Welcome to Luma",
        paragraphs: [
          "Luma Engine is a real-time 3D engine in active development by Brickstar Games. This documentation introduces its current direction and will grow alongside the engine.",
          "The engine is being built around a modern C++ core, Vulkan-based rendering, Lua scripting, and an integrated editor for materials and scenes.",
        ],
      },
      {
        id: "development-status",
        title: "Development status",
        paragraphs: [
          "Luma Engine is not yet publicly available. Some capabilities described here are planned or under development, and may change before release.",
        ],
        callout:
          "The first public 1.0 beta has a projected target of April 1, 2027. This is a target window, not a guaranteed release date.",
      },
      {
        id: "on-this-site",
        title: "Explore the documentation",
        bullets: [
          "Getting started: current availability and how to follow development.",
          "Editor: the planned scene, material, and asset workflows.",
          "Rendering: the engine’s Vulkan-based graphics direction.",
          "Scripting: the planned Lua integration.",
          "Animation: current concepts for character and motion workflows.",
        ],
      },
    ],
  },
  {
    slug: "getting-started",
    title: "Getting started",
    description:
      "Learn about Luma Engine availability and what to expect as development progresses.",
    group: "Start here",
    sections: [
      {
        id: "availability",
        title: "Availability",
        paragraphs: [
          "Luma Engine is in active development and does not currently have a public download. Installation steps, supported platforms, and system requirements will be published when a distributable build is ready.",
        ],
        callout:
          "There is no public launcher or downloadable release at this time. Avoid guides that claim to provide an official Luma build.",
      },
      {
        id: "follow-development",
        title: "Follow development",
        paragraphs: [
          "Development announcements and release timeline updates are published on the Luma Engine website. The projected beta target is April 1, 2027.",
        ],
        bullets: [
          "Check the News section on the Luma Engine website for official announcements.",
          "Revisit this documentation as implementation details and release information become available.",
        ],
      },
      {
        id: "what-to-expect",
        title: "What to expect from these docs",
        paragraphs: [
          "Pages distinguish current development direction from released functionality. Planned items are labeled as in development or prototype; this documentation does not imply that those features are ready to use.",
        ],
      },
    ],
  },
  {
    slug: "editor",
    title: "Luma Editor",
    description:
      "An overview of the integrated scene, material, and asset workflows planned for Luma.",
    group: "Engine",
    sections: [
      {
        id: "editor-overview",
        title: "Editor overview",
        paragraphs: [
          "Luma Engine is being developed with an integrated editor for working with scenes, materials, and assets. The editor and its workflows are still under development.",
        ],
      },
      {
        id: "material-editor",
        title: "Material editor",
        paragraphs: [
          "The planned visual material editor uses node-based authoring with a real-time preview. The initial beta scope includes material graph editing and a PBR preview workflow.",
        ],
        callout:
          "The material editor is a development target and should not be considered a finished or publicly available tool.",
      },
      {
        id: "scene-and-assets",
        title: "Scenes and assets",
        paragraphs: [
          "The announced editor direction includes a hierarchical 3D viewport, a scene outliner, and a content browser for managing textures, meshes, and materials.",
        ],
        bullets: [
          "Scene hierarchy and viewport workflows.",
          "Asset browsing and organization.",
          "Mesh LOD management as part of the planned asset pipeline.",
        ],
      },
    ],
  },
  {
    slug: "rendering",
    title: "Rendering",
    description:
      "Rendering architecture and graphics capabilities being developed for Luma Engine.",
    group: "Engine",
    sections: [
      {
        id: "rendering-architecture",
        title: "Rendering architecture",
        paragraphs: [
          "Luma Engine is being developed with a Vulkan-based rendering architecture. Vulkan is the graphics API direction for the engine; implementation and platform support are still in progress.",
        ],
      },
      {
        id: "materials-and-lighting",
        title: "Materials and lighting",
        paragraphs: [
          "The announced beta scope includes physically based materials, dynamic directional lighting, and real-time atmospheric scattering controls.",
        ],
        bullets: [
          "Node-based material authoring.",
          "Physically based rendering workflows.",
          "Atmospheric scattering models, including Rayleigh and Mie, are part of the stated development target.",
        ],
        callout:
          "These capabilities describe the published development direction and are not a claim that the features are production-ready today.",
      },
    ],
  },
  {
    slug: "scripting",
    title: "Lua scripting",
    description:
      "The planned Lua scripting layer and its relationship to the Luma Engine core.",
    group: "Engine",
    sections: [
      {
        id: "lua-integration",
        title: "Lua integration",
        paragraphs: [
          "Luma Engine’s announced architecture includes embedded Lua scripting alongside its C++ core. The intended role is to support gameplay logic and rapid iteration.",
        ],
      },
      {
        id: "scripting-status",
        title: "Current status",
        paragraphs: [
          "The scripting layer is under development. The public API, supported language version, project setup, and runtime behavior have not yet been published.",
        ],
        callout:
          "No code samples are provided yet because the public API and downloadable SDK are not available.",
      },
    ],
  },
  {
    slug: "animation",
    title: "Animation and Cicada",
    description:
      "An introduction to Luma’s animation direction and the Cicada motion-capture prototype.",
    group: "Engine",
    sections: [
      {
        id: "animation-direction",
        title: "Animation direction",
        paragraphs: [
          "Animation technology is part of the broader Luma Engine development effort. Character systems and animation workflows are not yet publicly released.",
        ],
      },
      {
        id: "cicada",
        title: "Cicada",
        paragraphs: [
          "Cicada is a motion-capture concept exploring video-driven motion capture, video-to-animation processing, and skeletal retargeting. It is currently a prototype.",
        ],
        callout:
          "Cicada is not a generally available product. Its scope and implementation may change during development.",
      },
    ],
  },
  {
    slug: "release-status",
    title: "Release status",
    description:
      "Public availability, release planning, and the current Luma Engine beta target.",
    group: "Release",
    sections: [
      {
        id: "current-status",
        title: "Current status",
        paragraphs: [
          "Luma Engine is in active development. There is no public 1.0 release, downloadable build, or published set of system requirements yet.",
        ],
      },
      {
        id: "beta-target",
        title: "Beta target",
        paragraphs: [
          "The first public 1.0 beta is projected for April 1, 2027. This target may change as development progresses.",
        ],
        callout:
          "Treat the date as a projected target, not a promise or confirmed availability date. Follow official Luma Engine announcements for changes.",
      },
      {
        id: "planned-beta-scope",
        title: "Planned beta scope",
        bullets: [
          "Vulkan-based rendering direction.",
          "Visual node-based material editor with a real-time PBR preview.",
          "Embedded Lua scripting.",
          "Hierarchical viewport and asset-management workflows.",
        ],
      },
    ],
  },
];

export const navigationGroups = [
  {
    title: "Start here",
    slugs: ["overview", "getting-started"],
  },
  {
    title: "Engine",
    slugs: ["editor", "rendering", "scripting", "animation"],
  },
  {
    title: "Release",
    slugs: ["release-status"],
  },
];

export function getDocHref(slug: string) {
  return slug === "overview" ? "/" : `/${slug}`;
}

export function getDocBySlug(slug: string) {
  return docPages.find((page) => page.slug === slug);
}
