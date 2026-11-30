import type { Metadata } from "next";
import { Container, Eyebrow, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "News",
  description: "Development updates and announcements from Luma Engine.",
};

export default function NewsPage() {
  return (
    <Section className="pt-36">
      <Container>
        <div className="max-w-3xl">
          <Eyebrow>News</Eyebrow>
          <h1 className="text-5xl font-semibold tracking-[-0.055em] sm:text-7xl">Development updates.</h1>
        </div>

        <article className="mt-14 max-w-4xl border-t border-white/[0.08] py-8">
          <time className="text-xs text-luma" dateTime="2026-11-22">November 22, 2026</time>
          <h2 className="mt-3 text-3xl font-semibold">Luma Engine 1.0 beta target set for April 2027</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate">
            The first public beta of Luma Engine is projected for April 1, 2027, with a focus on the Vulkan rendering pipeline,
            node-based material editing, Lua scripting, and real-time scene workflows.
          </p>
          <span className="mt-5 inline-block rounded-full border border-luma/20 bg-luma/[0.07] px-3 py-1 text-xs text-luma">
            Target timeline
          </span>
        </article>
      </Container>
    </Section>
  );
}
