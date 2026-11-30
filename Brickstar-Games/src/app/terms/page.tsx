import type { Metadata } from "next";
import { Container, Section, SectionHeading } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of service for ${siteConfig.name}.`,
};

export default function TermsPage() {
  return (
    <Section>
      <Container size="narrow">
        <SectionHeading title="Terms of Service" />
        <div className="space-y-6 text-text-muted leading-relaxed">
          <div className="rounded-[var(--radius-lg)] border border-warning/30 bg-warning/10 p-6">
            <p className="text-sm text-warning font-medium">
              This is a placeholder terms of service. Official legal copy should be provided by a
              qualified reviewer before publication.
            </p>
          </div>

          <h3 className="text-lg font-semibold text-text-primary">Use of this site</h3>
          <p>
            This website is provided for informational purposes about {siteConfig.name} and its
            projects. Use of this site is subject to these terms.
          </p>

          <h3 className="text-lg font-semibold text-text-primary">Intellectual property</h3>
          <p>
            All content, trademarks, and intellectual property on this site belong to their
            respective owners. The Brickstar Games name, logo, and Luma Engine name are
            properties of Brickstar Games.
          </p>

          <h3 className="text-lg font-semibold text-text-primary">Contact</h3>
          <p>
            For questions about these terms, contact us at{" "}
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="text-accent hover:text-accent-hover transition-colors"
            >
              {siteConfig.contactEmail}
            </a>
            .
          </p>
        </div>
      </Container>
    </Section>
  );
}
