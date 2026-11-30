import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { money } from "@luma/shared";
import ModelPreview from "@/components/ModelPreview";
import { catalog } from "@/repositories/catalog";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

const getAsset = cache(async (slug: string) => {
  if (!slug || slug.length > 120) notFound();
  const [asset] = await catalog.search({ slug });
  if (!asset) notFound();
  return asset;
});

export async function generateMetadata({ params }: Props) {
  const asset = await getAsset((await params).slug);
  return { title: asset.title, description: asset.description };
}

export default async function AssetPage({ params }: Props) {
  const asset = await getAsset((await params).slug);
  const categoryUrl =
    "/discover?" + new URLSearchParams({ category: asset.category });
  const orbitalRelay =
    asset.is_demo && asset.preview === "/previews/orbital-relay.glb";

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/discover">Discover</Link>
        <span aria-hidden="true">/</span>
        <Link href={categoryUrl}>{asset.category}</Link>
      </nav>
      <article className="detail listing">
        <header className="listing-heading">
          <h1>{asset.title}</h1>
          <p>
            By{" "}
            <Link className="under" href={"/creators/" + asset.creator_slug}>
              {asset.creator_name}
            </Link>
          </p>
        </header>
        <div className="listing-media">
          {asset.preview ? (
            <figure>
              <ModelPreview
                src={asset.preview}
                poster={
                  orbitalRelay ? "/previews/orbital-relay.webp" : asset.cover
                }
              />
              {orbitalRelay && (
                <figcaption>Orbital Relay · Companion design study</figcaption>
              )}
            </figure>
          ) : asset.cover ? (
            <div className="detail-image">
              <Image
                src={asset.cover}
                alt={asset.title + " cover artwork"}
                fill
                sizes="(max-width:760px) 100vw, 55vw"
              />
            </div>
          ) : (
            <p className="empty">Preview unavailable.</p>
          )}
        </div>
        <section className="listing-info">
          <h2>Asset details</h2>
          <dl className="listing-facts">
            <dt>Price</dt>
            <dd>{money(asset.price_minor)}</dd>
            <dt>Compatibility</dt>
            <dd>{asset.software.join(", ") || "Unspecified"}</dd>
            <dt>License</dt>
            <dd className="license-name">{asset.license_id}</dd>
            {asset.formats.length > 0 && (
              <>
                <dt>File formats</dt>
                <dd>{asset.formats.join(", ")}</dd>
              </>
            )}
          </dl>
          <h2>Description</h2>
          <p className="catalog-description">{asset.description}</p>
        </section>
      </article>
    </>
  );
}
