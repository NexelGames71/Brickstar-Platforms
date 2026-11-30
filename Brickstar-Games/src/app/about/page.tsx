import type { Metadata } from "next";
import Image from "next/image";
import { Container, Section } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description: `About ${siteConfig.name} — a game development studio creating games and technology.`,
};

export default function AboutPage() {
  return (
    <Section>
      <Container>
        <div className="flex flex-col lg:flex-row items-start justify-between gap-12 lg:gap-20">
          <div className="flex-1 max-w-3xl">
            <div className="flex items-center gap-4 mb-6">
              <Image
                src="/images/logo-mark.png"
                alt="Brickstar Games logo"
                width={72}
                height={72}
                className="object-contain drop-shadow-[0_0_20px_rgba(225,29,36,0.3)]"
              />
              <h1 className="text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl">
                About Brickstar Games
              </h1>
            </div>

            <p className="text-xl text-text-muted leading-relaxed">
              Brickstar Games is a game development studio focused on creating original games
              and building game development technology. We develop and publish our own titles
              while simultaneously building the{" "}
              <strong className="text-text-primary">Luma Engine</strong>, our in-house
              game engine technology.
            </p>

            <h2 className="text-2xl font-bold text-text-primary mt-12 mb-6">Our Mission & Approach</h2>
            <p className="text-lg text-text-muted leading-relaxed mb-6">
              We believe in building both the games and the tools to make them. By developing
              our own engine technology alongside our game projects, we create a tight feedback
              loop that drives innovation in both directions.
            </p>
          </div>

          <div className="w-full lg:w-96 rounded-[var(--radius-xl)] bg-surface border border-border p-8">
            <h3 className="text-xl font-bold text-text-primary mb-6">What We Do</h3>
            <ul className="space-y-4 text-text-muted">
              <li className="flex gap-3">
                <span className="text-accent font-bold">→</span>
                <span>Develop and publish original game titles</span>
              </li>
              <li className="flex gap-3">
                <span className="text-accent font-bold">→</span>
                <span>Build the Luma Engine with modern C++, Vulkan, and Lua</span>
              </li>
              <li className="flex gap-3">
                <span className="text-accent font-bold">→</span>
                <span>Create powerful developer tools for real-time creation</span>
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
