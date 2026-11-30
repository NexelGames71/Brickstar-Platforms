import type { Metadata } from "next";
import { Container, Section, SectionHeading } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy for ${siteConfig.name}.`,
};

export default function PrivacyPage() {
  return (
    <Section>
      <Container size="narrow">
        <SectionHeading title="Privacy Policy" />
        <div className="space-y-6 text-text-muted leading-relaxed">
          <div className="rounded-[var(--radius-lg)] border border-warning/30 bg-warning/10 p-6">
            <p className="text-sm text-warning font-medium">
              This is a placeholder privacy policy. Official legal copy should be provided by a
              qualified reviewer before publication.
            </p>
          </div>

          <h3 className="text-lg font-semibold text-text-primary">Information we collect</h3>
          <p>
            When you use our contact form, we collect the name, email address, and message you
            provide. We do not use tracking cookies, analytics, or third-party advertising on
            this site.
          </p>

          <h3 className="text-lg font-semibold text-text-primary">How we use your information</h3>
          <p>
            Information submitted through the contact form is used solely to respond to your
            inquiry. We do not sell, share, or distribute your personal information to third
            parties.
          </p>

          <h3 className="text-lg font-semibold text-text-primary">Contact</h3>
          <p>
            For privacy-related questions, contact us at{" "}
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
