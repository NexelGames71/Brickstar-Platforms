import { searchInput, type CatalogItem } from "@luma/shared";
import { database } from "@/lib/supabase";
import { check } from "@/lib/errors";
export interface SearchProvider {
  search(input: Record<string, unknown>): Promise<CatalogItem[]>;
}
function isDemoCatalogEnabled() {
  return (
    process.env.LUMA_DEMO_CATALOG === "1" &&
    process.env.NODE_ENV !== "production"
  );
}

export async function findPublicCreator(slug: string) {
  if (!/^[a-z0-9][a-z0-9-]{1,49}$/.test(slug)) return null;
  if (isDemoCatalogEnabled()) {
    const { demoCreator } = await import("./demo");
    return demoCreator(slug);
  }
  const db = await database();
  const result = await db
    .from("publisher_profiles")
    .select("display_name, biography")
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();
  check(result.error);
  return result.data;
}

export const catalog: SearchProvider = {
  async search(input) {
    const p = searchInput.parse(input);
    const args = {
      term: p.q,
      kind: p.category,
      platform: p.software,
      cost: p.price,
      ordering: p.sort,
      page_num: p.page,
      creator: p.creator,
      item_slug: p.slug,
      license: p.license,
      file_format: p.format,
      min_price: p.min,
      max_price: p.max,
      min_rating: p.rating,
    };
    if (isDemoCatalogEnabled()) {
      const { demoSearch } = await import("./demo");
      return demoSearch(Object.values(args));
    }
    const db = await database();
    const result = await db.rpc("search_catalog", args);
    check(result.error);
    return result.data as CatalogItem[];
  },
};
