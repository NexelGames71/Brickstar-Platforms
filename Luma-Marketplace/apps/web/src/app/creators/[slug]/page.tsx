import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Empty } from "@luma/ui";
import { Cards } from "@/components/Catalog";
import { catalog, findPublicCreator } from "@/repositories/catalog";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};
export const dynamic = "force-dynamic";

const getCreator = cache(async (slug: string) => {
  const creator = await findPublicCreator(slug);
  if (!creator) notFound();
  return creator;
});

export async function generateMetadata({ params }: Props) {
  const creator = await getCreator((await params).slug);
  return { title: creator.display_name, description: creator.biography };
}

export default async function CreatorPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const creator = await getCreator(slug);
  const rawPage = (await searchParams).page ?? "1";
  const page = Number(rawPage);
  if (
    typeof rawPage !== "string" ||
    !Number.isInteger(page) ||
    page < 1 ||
    page > 1000
  )
    notFound();
  const items = await catalog.search({ creator: slug, page });
  if (page > 1 && !items.length) notFound();

  return (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/discover">Discover</Link>
      </nav>
      <header className="creator-heading">
        <p className="eyebrow">CREATOR STOREFRONT</p>
        <h1>{creator.display_name}</h1>
        {creator.biography && (
          <p className="catalog-description">{creator.biography}</p>
        )}
      </header>
      <section aria-labelledby="published-assets">
        <div className="section-head">
          <h2 id="published-assets">Published assets</h2>
        </div>
        {items.length ? (
          <Cards items={items} />
        ) : (
          <Empty title="No published assets yet" />
        )}
        {(page > 1 || Number(items[0]?.total) > 24) && (
          <nav className="pager" aria-label="Creator asset pages">
            {page > 1 && (
              <Link href={`/creators/${slug}?page=${page - 1}`}>
                Previous page
              </Link>
            )}
            <span>Page {page}</span>
            {page < 1000 && Number(items[0]?.total) > page * 24 && (
              <Link href={`/creators/${slug}?page=${page + 1}`}>Next page</Link>
            )}
          </nav>
        )}
      </section>
    </>
  );
}
