import Link from "next/link";
import { Container, Section } from "@/components/ui";

export default function NotFound() {
  return (
    <Section>
      <Container size="narrow">
        <div className="text-center py-12">
          <p className="text-6xl font-extrabold text-accent">404</p>
          <h1 className="mt-4 text-2xl font-bold text-text-primary">Page not found</h1>
          <p className="mt-2 text-text-muted">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 text-accent hover:text-accent-hover transition-colors font-medium"
          >
            ← Back to home
          </Link>
        </div>
      </Container>
    </Section>
  );
}
