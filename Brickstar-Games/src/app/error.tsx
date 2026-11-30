"use client";

import Link from "next/link";
import { Container, Section, Button } from "@/components/ui";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Section>
      <Container size="narrow">
        <div className="text-center py-12">
          <p className="text-6xl font-extrabold text-error">Error</p>
          <h1 className="mt-4 text-2xl font-bold text-text-primary">Something went wrong</h1>
          <p className="mt-2 text-text-muted">
            An unexpected error occurred. Please try again.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Button variant="primary" onClick={() => reset()}>
              Try again
            </Button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-accent hover:text-accent-hover transition-colors font-medium min-h-[44px]"
            >
              ← Back to home
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}
