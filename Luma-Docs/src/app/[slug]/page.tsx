import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocArticle } from "@/components/doc-article";
import { DocsFrame } from "@/components/docs-frame";
import { docPages, getDocBySlug } from "@/content/docs";

interface DocRouteProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return docPages
    .filter((page) => page.slug !== "overview")
    .map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: DocRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getDocBySlug(slug);
  if (!page) return {};
  return { title: page.title, description: page.description };
}

export default async function DocRoute({ params }: DocRouteProps) {
  const { slug } = await params;
  const page = getDocBySlug(slug);
  if (!page) notFound();

  return (
    <DocsFrame page={page}>
      <DocArticle page={page} />
    </DocsFrame>
  );
}
