import type { Metadata } from "next";
import { Container, Eyebrow, LinkButton, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Download",
  description: "Download availability and release status for Luma Engine.",
};

export default function DownloadPage() {
  return (
    <Section className="pt-36">
      <Container>
        <div className="mx-auto max-w-3xl rounded-[28px] border border-white/[0.08] bg-panel px-6 py-16 text-center sm:px-12">
          <Eyebrow>Engine download</Eyebrow>
          <h1 className="text-5xl font-semibold tracking-[-0.055em] sm:text-7xl">Luma is under construction.</h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-slate">
            Public download availability has not been announced. Follow development updates for release and early-access announcements.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <LinkButton href="/news">Read development updates</LinkButton>
            <LinkButton href="/features" variant="secondary">Explore features</LinkButton>
          </div>
          <p className="mt-8 text-xs text-slate">Beta 1.0 timeline target: April 1, 2027</p>
        </div>
      </Container>
    </Section>
  );
}
