import type { Metadata } from "next";
import { Container, Eyebrow, Section, LinkButton } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Community",
  description: "Developer resources and community channels for Luma Engine.",
};

export default function CommunityPage() {
  return (
    <Section className="pt-36">
      <Container>
        <div className="max-w-3xl">
          <Eyebrow>Community</Eyebrow>
          <h1 className="text-5xl font-semibold tracking-[-0.055em] sm:text-7xl">Create with other builders.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate">
            Community channels and developer resources will be listed here as independent properties become available.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Documentation", "Guides and technical references", siteConfig.docsUrl],
            ["Marketplace", "Assets and reusable tools", siteConfig.marketplaceUrl],
            ["Community", "Developer discussion and updates", siteConfig.communityUrl],
          ].map(([title, description, url]) => (
            <article key={title} className="rounded-[20px] border border-white/[0.08] bg-panel p-7">
              <h2 className="text-xl font-semibold">{title}</h2>
              <p className="mt-3 min-h-12 text-sm leading-6 text-slate">{description}</p>
              {url ? (
                <LinkButton href={url} external variant="secondary" className="mt-6 w-full">Visit {title}</LinkButton>
              ) : (
                <div className="mt-6 rounded-full border border-white/[0.08] px-5 py-3 text-center text-xs text-slate">Coming soon</div>
              )}
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
