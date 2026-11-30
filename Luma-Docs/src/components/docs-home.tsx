import Image from "next/image";
import Link from "next/link";

const guides = [
  {
    title: "What’s New",
    description: "Development status, release planning, and the current beta target.",
    href: "/release-status",
    image: "/images/luma/luma-material-nodes.png",
    category: "Release",
  },
  {
    title: "Getting Started",
    description: "Learn about availability and how to follow Luma Engine development.",
    href: "/getting-started",
    image: "/images/luma/luma-viewport-rock.png",
    category: "Start here",
  },
  {
    title: "Understanding the Engine",
    description: "Explore Luma’s C++ core, Vulkan rendering direction, and Lua scripting plans.",
    href: "/rendering",
    image: "/images/luma/luma-atmosphere-editor.png",
    category: "Engine",
  },
  {
    title: "Working with the Editor",
    description: "Learn about the developing scene, material, and asset workflows.",
    href: "/editor",
    image: "/images/luma/luma-material-editor.png",
    category: "Engine",
  },
  {
    title: "Scripting",
    description: "Read about the planned Lua layer and its relationship to the C++ core.",
    href: "/scripting",
    image: "/images/luma/luma-material-nodes.png",
    category: "Engine",
  },
  {
    title: "Animation and Cicada",
    description: "Explore Luma’s animation direction and the motion-capture prototype.",
    href: "/animation",
    image: "/images/luma/luma-viewport-rock.png",
    category: "Engine",
  },
];

export function DocsHome() {
  return (
    <div className="max-w-[1080px]">
      <header className="mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-doc-accent">
          Luma Engine · Developer Documentation
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl">
          Luma Engine Documentation
        </h1>
        <p className="mt-3 text-sm leading-6 text-doc-muted sm:text-base">
          Technical resources for learning about Luma Engine and its evolving tools.
        </p>
      </header>

      <div className="docs-banner relative mb-5 flex min-h-[150px] items-end overflow-hidden rounded-lg border border-white/[0.08] bg-doc-panel sm:min-h-[176px]">
        <Image
          src="/images/luma/luma-atmosphere-editor.png"
          alt=""
          fill
          priority
          className="object-cover object-center"
          sizes="(max-width: 1080px) 100vw, 1080px"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,9,13,.83),rgba(7,9,13,.16)),linear-gradient(0deg,rgba(7,9,13,.74),transparent_78%)]" />
        <div className="relative z-10 p-5 sm:p-7">
          <span className="rounded border border-white/15 bg-black/25 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-doc-accent backdrop-blur">
            In active development
          </span>
          <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-white sm:text-base">
            Explore the technology and workflows taking shape in Luma Engine.
          </p>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Explore the documentation</h2>
        <span className="text-[11px] text-doc-muted">Guides · Preview</span>
      </div>

      <div className="space-y-3">
        {guides.map((guide) => (
          <Link
            key={guide.title}
            href={guide.href}
            className="group flex min-h-[92px] overflow-hidden rounded-lg border border-white/[0.07] bg-[#17191e] transition hover:border-doc-accent/35 hover:bg-[#1b1e24]"
          >
            <div className="relative w-[92px] shrink-0 overflow-hidden bg-[#101318] sm:w-[112px]">
              <Image
                src={guide.image}
                alt=""
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
                sizes="112px"
              />
              <div className="absolute inset-0 bg-black/10" />
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-between gap-5 px-4 py-4 sm:px-5">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-doc-accent/85">
                  {guide.category}
                </p>
                <h3 className="mt-1 text-sm font-semibold text-white sm:text-base">{guide.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-doc-muted sm:text-sm">
                  {guide.description}
                </p>
              </div>
              <span aria-hidden="true" className="hidden shrink-0 text-doc-muted transition group-hover:translate-x-1 group-hover:text-doc-accent sm:block">
                →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
