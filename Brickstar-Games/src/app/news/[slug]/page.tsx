import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Container, Section, Badge } from "@/components/ui";
import { articles, getPublishedArticles } from "@/content";
import { formatDate } from "@/lib/utils";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = true;

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug && a.published);
  if (!article) return {};
  return {
    title: article.title,
    description: article.summary,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getPublishedArticles(articles).find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  return (
    <Section>
      <Container size="narrow">
        <nav className="mb-8" aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-sm text-text-muted">
            <li>
              <Link href="/news" className="hover:text-text-primary transition-colors">
                News
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-text-primary truncate">{article.title}</li>
          </ol>
        </nav>

        <article>
          <header className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              {article.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-text-muted">
              <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
              {article.author && <span>by {article.author}</span>}
            </div>
            {article.tags && article.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {article.tags.map((tag) => (
                  <Badge key={tag} variant="default">{tag}</Badge>
                ))}
              </div>
            )}

            {article.coverImage && (
              <div className="aspect-[1872/1056] relative rounded-2xl overflow-hidden border border-border/80 my-8 shadow-2xl">
                <Image
                  src={article.coverImage}
                  alt={article.coverAlt || article.title}
                  fill
                  priority
                  unoptimized
                  className="object-cover object-top"
                  sizes="(max-width: 1024px) 100vw, 800px"
                />
              </div>
            )}
          </header>

          <div className="text-text-muted leading-relaxed whitespace-pre-line">
            {article.body}
          </div>
        </article>

        <div className="mt-12 border-t border-border pt-6">
          <Link
            href="/news"
            className="text-sm text-accent hover:text-accent-hover transition-colors"
          >
            ← Back to news
          </Link>
        </div>
      </Container>
    </Section>
  );
}
