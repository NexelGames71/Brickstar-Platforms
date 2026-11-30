import { catalog } from "@/repositories/catalog";
import { Empty } from "@luma/ui";
import { Cards } from "./Catalog";
import Link from "next/link";
import { ZodError } from "zod";
export default async function CatalogResults({
  filters = {},
  list = false,
  limit = 24,
}: {
  filters?: Record<string, string>;
  list?: boolean;
  limit?: number;
}) {
  let rows;
  try {
    rows = await catalog.search(filters);
  } catch (error) {
    if (error instanceof ZodError)
      return (
        <Empty title="Check your search filters">
          <Link href="/discover">Reset filters</Link>
        </Empty>
      );
    return (
      <Empty title="Catalog unavailable">
        The catalog database could not be reached. Try again once the service is
        connected.
      </Empty>
    );
  }
  const page = Number(filters.page ?? 1);
  const href = (page: number) =>
    "/discover?" + new URLSearchParams({ ...filters, page: String(page) });
  if (!rows.length)
    return (
      <Empty title="No assets found">
        <Link href="/discover">Clear filters</Link>
      </Empty>
    );
  return (
    <>
      <Cards items={rows.slice(0, limit)} list={list} />
      {(page > 1 || Number(rows[0].total) > page * 24) && (
        <nav className="pager">
          {page > 1 && <Link href={href(page - 1)}>Previous page</Link>}
          <span>Page {page}</span>
          {Number(rows[0].total) > page * 24 && (
            <Link href={href(page + 1)}>Next page</Link>
          )}
        </nav>
      )}
    </>
  );
}
