import { Container, LinkButton, Section } from "@/components/ui";

export default function NotFound() {
  return (
    <Section className="pt-36">
      <Container>
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-luma">404</p>
          <h1 className="mt-5 text-5xl font-semibold tracking-[-0.05em]">Page not found.</h1>
          <div className="mt-8">
            <LinkButton href="/">Return home</LinkButton>
          </div>
        </div>
      </Container>
    </Section>
  );
}
