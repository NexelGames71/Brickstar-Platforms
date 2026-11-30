import type { Metadata } from "next";
import { Container, Section, SectionHeading, Badge, LinkButton } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";
import { EngineGallery } from "@/components/technology/engine-gallery";

export const metadata: Metadata = {
  title: "Technology",
  description:
    "Luma Engine — game engine technology developed by Brickstar Games. Built with C++, Vulkan rendering, and Lua scripting.",
};

const engineFeatures = [
  {
    title: "C++ Core",
    description: "High-performance engine core built in modern C++ for speed and reliability.",
  },
  {
    title: "Vulkan Rendering",
    description:
      "Vulkan-based rendering pipeline designed for modern GPU architectures and cross-platform support.",
  },
  {
    title: "Lua Scripting",
    description: "Integrated Lua scripting layer for rapid gameplay prototyping and game logic.",
  },
  {
    title: "Material Editor",
    description:
      "Visual material editor for creating and iterating on shaders and surface materials.",
  },
];

export default function TechnologyPage() {
  const lumaUrl = siteConfig.externalLinks.lumaEngine;

  return (
    <Section>
      <Container>
        <SectionHeading
          title="Luma Engine"
          subtitle="Game engine technology developed by Brickstar Games"
        />

        <div className="w-full">
          <div className="flex items-center gap-3 mb-6">
            <Badge variant="accent">In development</Badge>
          </div>

          <p className="text-text-muted leading-relaxed text-xl max-w-4xl">
            Luma Engine is a game engine being built by Brickstar Games. It features a C++ core,
            Vulkan-based rendering, Lua scripting integration, and a visual material editor. The
            engine is currently in active development and is not yet publicly available.
          </p>

          {/* Interactive Engine Gallery */}
          <div className="mt-12">
            <EngineGallery />
          </div>

          {/* Feature grid */}
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {engineFeatures.map((feature) => (
              <div
                key={feature.title}
                className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 hover:border-accent/40 transition-colors"
              >
                <h3 className="text-lg font-semibold text-text-primary">{feature.title}</h3>
                <p className="mt-2 text-sm text-text-muted leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* External link — only shown when configured */}
          {lumaUrl && (
            <div className="mt-12">
              <LinkButton href={lumaUrl} variant="secondary" size="lg" external>
                Visit Luma Engine site ↗
              </LinkButton>
            </div>
          )}

          {!lumaUrl && (
            <div className="mt-12 rounded-[var(--radius-lg)] border border-border bg-surface p-8 text-center max-w-3xl">
              <p className="text-sm text-text-muted">
                The dedicated Luma Engine website is coming soon. Stay tuned for updates.
              </p>
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
