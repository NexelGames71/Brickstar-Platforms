import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container, Section, SectionHeading, Card, EmptyState } from "@/components/ui";
import { articles, getPublishedArticles } from "@/content";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "News",
  description: "Latest updates and announcements from Brickstar Games.",
};

export default function NewsPage() {
  const publishedArticles = getPublishedArticles(articles);

  return (
    <Section>
      <Container>
        <SectionHeading
          title="News"
          subtitle={
            publishedArticles.length > 0
              ? "Updates and announcements from the studio"
              : undefined
          }
        />

        {publishedArticles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {publishedArticles.map((article) => (
              <Card key={article.id} hover>
                {article.coverImage && (
                  <div className="aspect-video relative bg-surface-raised">
                    <Image
                      src={article.coverImage}
                      alt={article.coverAlt || article.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                )}
                <div className="p-5">
                  <time className="text-xs text-text-muted" dateTime={article.publishedAt}>
                    {formatDate(article.publishedAt)}
                  </time>
                  <h3 className="mt-2 text-lg font-semibold text-text-primary">
                    <Link
                      href={`/news/${article.slug}`}
                      className="hover:text-accent transition-colors"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-text-muted line-clamp-3">{article.summary}</p>
                  {article.tags && article.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {article.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs bg-surface-raised text-text-muted px-2 py-0.5 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No news yet"
            description="We'll share updates and announcements here as they happen."
            className="w-full py-16"
          />
        )}
      </Container>
    </Section>
  );
}
