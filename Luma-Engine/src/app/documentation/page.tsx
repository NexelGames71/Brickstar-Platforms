import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Documentation and technical resources for Luma Engine.",
};

export default function DocumentationPage() {
  return (
    <Section className="pt-36">
      <Container>
        <div className="max-w-3xl">
          <Eyebrow>Documentation</Eyebrow>
          <h1 className="text-5xl font-semibold tracking-[-0.055em] sm:text-7xl">
            Build with Luma.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate">
            The Luma Engine documentation portal is being prepared. Technical guides and getting-started resources will be published here as they become available.
          </p>
          <Link
            href="/features"
            className="mt-8 inline-flex min-h-11 items-center text-sm font-semibold text-luma hover:text-luma-bright"
          >
            Explore engine features →
          </Link>
        </div>
      </Container>
    </Section>
  );
}
