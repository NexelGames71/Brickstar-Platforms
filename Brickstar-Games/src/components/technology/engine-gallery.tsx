"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface GalleryItem {
  id: string;
  title: string;
  tabLabel: string;
  category: string;
  description: string;
  src: string;
  alt: string;
  tags: string[];
}

const engineScreenshots: GalleryItem[] = [
  {
    id: "material-editor",
    title: "Node-Based Material Editor",
    tabLabel: "Material Graph",
    category: "Shading & Materials",
    description:
      "Visual shader creation pipeline featuring mathematical node operators, texture sampling, and live PBR sphere preview.",
    src: "/images/luma/luma-material-editor.png",
    alt: "Luma Engine material editor with full node graph, details panel, and viewport preview sphere",
    tags: ["Visual Node Graph", "PBR Pipeline", "Live Preview"],
  },
  {
    id: "material-nodes",
    title: "Shader Logic & Parameter Control",
    tabLabel: "Shader Wiring",
    category: "Shading & Materials",
    description:
      "Deep node network inspecting Normal Texture coordinates, Component Masks, Emissive Color blending, and Roughness parameters.",
    src: "/images/luma/luma-material-nodes.png",
    alt: "Luma Engine zoomed-in node graph showing normal maps, emissive texture parameters, and math nodes",
    tags: ["Normal Mapping", "Component Masking", "Emissive Blending"],
  },
  {
    id: "pbr-viewport",
    title: "Real-Time 3D Viewport & PBR Rendering",
    tabLabel: "3D Viewport",
    category: "Rendering & Geometry",
    description:
      "High-fidelity mesh rendering with LOD hierarchies, texture asset streaming, and photorealistic PBR material response.",
    src: "/images/luma/luma-viewport-rock.png",
    alt: "Luma Engine 3D viewport rendering a photorealistic granite mossy rock with full texture sets",
    tags: ["LOD0 Mesh", "PBR Shading", "Asset Browser"],
  },
  {
    id: "atmosphere-system",
    title: "Atmosphere & Physical Sky Rendering",
    tabLabel: "Atmosphere & Light",
    category: "Lighting & World",
    description:
      "Physically-based sky rendering implementing Rayleigh and Mie scattering, dynamic exposure (EV), and directional sunlight.",
    src: "/images/luma/luma-atmosphere-editor.png",
    alt: "Luma Engine atmosphere inspector showing Rayleigh and Mie scattering parameters, exposure, and Sponza scene assets",
    tags: ["Rayleigh Scattering", "Mie Scattering", "Exposure Control"],
  },
];

export function EngineGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = engineScreenshots[activeIndex];

  return (
    <div className="w-full space-y-6">
      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border/80 pb-4">
        {engineScreenshots.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer flex items-center gap-2",
                isActive
                  ? "bg-accent text-bg font-semibold shadow-[0_2px_15px_rgba(242,140,40,0.3)]"
                  : "bg-surface text-text-muted hover:text-text-primary hover:bg-surface-raised border border-border/60",
              )}
            >
              <span>{item.tabLabel}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-bg" />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Active Viewer */}
      <div className="rounded-[var(--radius-xl)] overflow-hidden border border-border/80 bg-black shadow-[0_16px_60px_rgba(0,0,0,0.85)] relative group">
        <a
          href={active.src}
          target="_blank"
          rel="noopener noreferrer"
          className="block aspect-[1872/1056] w-full relative cursor-zoom-in overflow-hidden"
          title="Click to view full 1080p+ native resolution in new tab"
        >
          <Image
            key={active.src}
            src={active.src}
            alt={active.alt}
            fill
            priority
            unoptimized
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.01]"
            sizes="(max-width: 1920px) 100vw, 1920px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/95 via-transparent to-transparent opacity-25 pointer-events-none" />

          {/* Quick full-resolution badge on hover */}
          <div className="absolute top-4 right-4 bg-bg/90 backdrop-blur-md px-3.5 py-1.5 rounded-lg text-xs font-mono text-text-primary border border-border opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 shadow-xl">
            <span>View Native 1872×1056</span>
            <span>↗</span>
          </div>
        </a>

        {/* Subsystem Details & Technical Capabilities */}
        <div className="p-6 sm:p-8 bg-surface border-t border-border/70 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs font-mono text-accent uppercase tracking-wider">
                {active.category}
              </span>
              <span className="text-text-muted/40">•</span>
              <span className="text-xs font-mono text-text-muted">Native 1872 × 1056</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              {active.title}
            </h3>
            <p className="text-text-muted mt-2 text-sm sm:text-base leading-relaxed">
              {active.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            {active.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-mono bg-surface-raised px-3.5 py-1.5 rounded-full text-text-muted border border-border"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Clickable Subsystem Thumbnails */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
        {engineScreenshots.map((item, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "group text-left rounded-xl overflow-hidden border p-2 transition-all duration-300 cursor-pointer bg-surface",
                isSelected
                  ? "border-accent shadow-[0_0_20px_rgba(242,140,40,0.25)] ring-1 ring-accent"
                  : "border-border/70 hover:border-border hover:bg-surface-raised opacity-70 hover:opacity-100",
              )}
            >
              <div className="aspect-[16/9] w-full relative rounded-lg overflow-hidden bg-black mb-2">
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  unoptimized
                  className="object-cover object-top"
                  sizes="25vw"
                />
              </div>
              <p className="text-xs font-semibold text-text-primary truncate group-hover:text-accent transition-colors">
                {item.title}
              </p>
              <p className="text-[11px] text-text-muted truncate mt-0.5">
                {item.category}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
