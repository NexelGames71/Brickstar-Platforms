import type { Metadata } from "next";
import Image from "next/image";
import { Container, Eyebrow, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Showcase",
  description: "Visual demonstrations and projects created with Luma Engine.",
};

export default function ShowcasePage() {
  return (
    <Section className="pt-36">
      <Container>
        <div className="max-w-3xl">
          <Eyebrow>Showcase</Eyebrow>
          <h1 className="text-5xl font-semibold tracking-[-0.055em] sm:text-7xl">Worlds created with Luma.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate">
            A closer look at environments and editor workflows under development.
          </p>
        </div>

        <article className="mt-16 overflow-hidden rounded-[24px] border border-white/[0.08] bg-panel">
          <div className="relative aspect-[16/9]">
            <Image
              src="/images/luma/luma-atmosphere-editor.png"
              alt="Luma Engine environment editor demonstration"
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          </div>
          <div className="p-7 sm:p-9">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-luma">Development preview</span>
            <h2 className="mt-3 text-3xl font-semibold">Atmosphere and environment tooling</h2>
            <p className="mt-4 max-w-3xl leading-7 text-slate">
              Preview material for the visual environment, lighting, and editor workflows currently being explored in Luma Engine.
            </p>
          </div>
        </article>
      </Container>
    </Section>
  );
}
