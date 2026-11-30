import Image from "next/image";
import Link from "next/link";
import { Container, Section, SectionHeading, Badge, Card, EmptyState, LinkButton } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";
import { games, articles, getFeaturedGames, getPublishedArticles } from "@/content";
import { formatDate } from "@/lib/utils";

export default function HomePage() {
  const featuredGames = getFeaturedGames(games);
  const latestArticles = getPublishedArticles(articles).slice(0, 3);

  return (
    <>
      {/* ── Hero with Animated Background ── */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden py-24 sm:py-32 lg:py-40">
        {/* Full-bleed animated background */}
        <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none select-none bg-black">
          <Image
            src="/images/logo-animated.gif"
            alt=""
            fill
            unoptimized
            priority
            className="object-cover object-center opacity-40 sm:opacity-50"
          />
        </div>

        {/* Cinematic Vignette & Gradient Overlays */}
        <div
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(16,17,20,0.35) 0%, rgba(16,17,20,0.8) 60%, rgba(16,17,20,1) 100%)",
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-bg to-transparent -z-10 pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-bg to-transparent -z-10 pointer-events-none" />

        <Container>
          <div className="flex flex-col items-center text-center max-w-5xl mx-auto relative z-10">
            <div className="animate-fade-in-up">
              <Badge variant="accent" className="mb-6 px-4 py-1.5 text-sm uppercase tracking-wider font-semibold">
                Game Studio &amp; Technology
              </Badge>
            </div>

            <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl lg:text-8xl xl:text-9xl drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)] animate-fade-in-up-delay-1">
              <span className="text-text-primary">Brickstar</span>{" "}
              <span className="text-accent">Games</span>
            </h1>

            <p className="mt-8 max-w-3xl text-xl sm:text-2xl lg:text-3xl text-text-muted leading-relaxed font-light drop-shadow-md animate-fade-in-up-delay-2">
              A game development studio creating original titles and building technology.
              We develop games and the{" "}
              <strong className="text-text-primary font-semibold">Luma Engine</strong>.
            </p>

            <div className="mt-12 flex flex-wrap gap-5 justify-center animate-fade-in-up-delay-3">
              <LinkButton href="/games" variant="primary" size="lg" className="px-10 py-4 text-base font-semibold">
                Our Games
              </LinkButton>
              <LinkButton href="/technology" variant="secondary" size="lg" className="px-10 py-4 text-base font-semibold">
                Luma Engine
              </LinkButton>
            </div>
          </div>
        </Container>

        {/* Floating scroll indicator */}
        <div className="absolute bottom-6 inset-x-0 flex justify-center animate-float pointer-events-none opacity-50">
          <div className="flex flex-col items-center gap-1.5 text-xs text-text-muted tracking-widest uppercase font-mono">
            <span>Explore</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-bounce">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>
      </section>

      {/* ── Featured Games ── */}
      <Section bg="surface">
        <Container>
          <SectionHeading
            title="Games"
            subtitle={
              featuredGames.length > 0
                ? "Featured projects from our studio"
                : undefined
            }
          />
          {featuredGames.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {featuredGames.map((game) => (
                <Card key={game.id} hover>
                  {game.coverImage && (
                    <div className="aspect-video relative bg-surface-raised">
                      <Image
                        src={game.coverImage}
                        alt={game.coverAlt || game.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-semibold text-text-primary">{game.title}</h3>
                      <Badge
                        variant={
                          game.status === "released"
                            ? "success"
                            : game.status === "early-access"
                              ? "accent"
                              : "default"
                        }
                      >
                        {game.status.replace("-", " ")}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-text-muted line-clamp-2">{game.summary}</p>
                    {game.genre && (
                      <p className="mt-3 text-xs text-text-muted">{game.genre}</p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Projects in development"
              description="We're working on exciting new titles. Check back soon for announcements."
              className="w-full py-16"
            />
          )}
          {featuredGames.length > 0 && (
            <div className="mt-8 text-center">
              <LinkButton href="/games" variant="secondary">
                View all games →
              </LinkButton>
            </div>
          )}
        </Container>
      </Section>

      {/* ── Technology ── */}
      <Section bg="default">
        <Container>
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-20">
            <div className="flex-1 max-w-2xl">
              <SectionHeading title="Technology" align="left" />
              <p className="text-lg text-text-muted leading-relaxed">
                Brickstar develops the <strong className="text-text-primary">Luma Engine</strong>, a
                game engine built with a C++ core, Vulkan-based rendering, Lua scripting, and an
                integrated material editor. Luma Engine is currently in active development.
              </p>
              <div className="mt-8">
                <LinkButton href="/technology" variant="secondary" size="lg">
                  Learn more about Luma Engine →
                </LinkButton>
              </div>
            </div>
            <div className="flex-1 w-full max-w-2xl relative group">
              <div className="relative aspect-[1872/1056] rounded-[var(--radius-xl)] overflow-hidden border border-border/80 bg-black shadow-[0_10px_40px_rgba(0,0,0,0.8)] transition-all duration-500 group-hover:border-accent/60 group-hover:shadow-[0_0_50px_rgba(242,140,40,0.25)] group-hover:-translate-y-1">
                <Image
                  src="/images/luma-material-editor.png"
                  alt="Luma Engine material editor with node graph and real-time PBR preview viewport"
                  fill
                  unoptimized
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.02]"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-transparent to-transparent opacity-60 pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs">
                  <span className="font-mono bg-bg/85 backdrop-blur-md px-3 py-1 rounded-md text-text-primary border border-border/60">
                    Material Editor Preview
                  </span>
                  <span className="font-mono bg-accent/20 backdrop-blur-md px-3 py-1 rounded-md text-accent border border-accent/40">
                    Luma Engine
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* ── Latest News ── */}
      {latestArticles.length > 0 && (
        <Section bg="surface">
          <Container>
            <SectionHeading title="Latest News" subtitle="Updates from the studio" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map((article) => (
                <Card key={article.id} hover>
                  <div className="p-5">
                    <time className="text-xs text-text-muted" dateTime={article.publishedAt}>
                      {formatDate(article.publishedAt)}
                    </time>
                    <h3 className="mt-2 text-lg font-semibold text-text-primary">
                      <Link href={`/news/${article.slug}`} className="hover:text-accent transition-colors">
                        {article.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm text-text-muted line-clamp-3">{article.summary}</p>
                  </div>
                </Card>
              ))}
            </div>
            <div className="mt-8 text-center">
              <LinkButton href="/news" variant="secondary">
                All news →
              </LinkButton>
            </div>
          </Container>
        </Section>
      )}

      {/* ── Studio Mission ── */}
      <Section bg={latestArticles.length > 0 ? "default" : "surface"}>
        <Container size="narrow">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-text-primary sm:text-3xl">
              Building games and technology
            </h2>
            <p className="mt-4 text-text-muted leading-relaxed max-w-xl mx-auto">
              {siteConfig.name} is focused on creating engaging games and developing
              cutting-edge game development technology. We believe in building tools
              that empower creators and experiences that inspire players.
            </p>
          </div>
        </Container>
      </Section>
    </>
  );
}
