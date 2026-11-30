import type { Metadata } from "next";
import { Container, Section, SectionHeading, Card, Badge, EmptyState } from "@/components/ui";
import Image from "next/image";
import { games, getPublishedGames } from "@/content";

export const metadata: Metadata = {
  title: "Games",
  description: "Games developed and published by Brickstar Games.",
};

export default function GamesPage() {
  const publishedGames = getPublishedGames(games);

  return (
    <Section>
      <Container>
        <SectionHeading
          title="Our Games"
          subtitle={
            publishedGames.length > 0
              ? "Games developed and published by Brickstar Games"
              : undefined
          }
        />

        {publishedGames.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {publishedGames.map((game) => (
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
                  <p className="mt-2 text-sm text-text-muted">{game.summary}</p>
                  {game.genre && (
                    <p className="mt-3 text-xs text-text-muted">
                      <span className="font-medium text-text-primary">Genre:</span> {game.genre}
                    </p>
                  )}
                  {game.platforms && game.platforms.length > 0 && (
                    <p className="mt-1 text-xs text-text-muted">
                      <span className="font-medium text-text-primary">Platforms:</span>{" "}
                      {game.platforms.join(", ")}
                    </p>
                  )}
                  {game.storeLinks && game.storeLinks.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {game.storeLinks.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-accent hover:text-accent-hover transition-colors"
                        >
                          {link.label} ↗
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Projects in development"
            description="We're working on new titles. Check back soon for announcements and releases."
            className="w-full py-16"
          />
        )}
      </Container>
    </Section>
  );
}
