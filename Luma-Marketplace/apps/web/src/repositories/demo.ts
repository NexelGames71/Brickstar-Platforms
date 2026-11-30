import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import type { CatalogItem } from "@luma/shared";
const local = globalThis as typeof globalThis & { lumaDemo?: Promise<PGlite> };
async function load() {
  const db = new PGlite();
  const dir = path.resolve(process.cwd(), "../../packages/database");
  await db.exec(await readFile(path.join(dir, "demo-bootstrap.sql"), "utf8"));
  for (const name of (await readdir(path.join(dir, "migrations")))
    .filter((n) => n.endsWith(".sql"))
    .sort()) {
    await db.exec(await readFile(path.join(dir, "migrations", name), "utf8"));
  }
  await db.exec(await readFile(path.join(dir, "seed-demo.sql"), "utf8"));
  await db.exec("set role anon");
  return db;
}
function demoDatabase() {
  return (local.lumaDemo ??= load().catch((error) => {
    local.lumaDemo = undefined;
    throw error;
  }));
}

export async function demoSearch(args: (string | number)[]) {
  const db = await demoDatabase();
  const parameters = args.map((_, index) => "$" + (index + 1)).join(",");
  return (
    await db.query<CatalogItem>(
      "select * from public.search_catalog(" + parameters + ")",
      args,
    )
  ).rows;
}

export async function demoCreator(slug: string) {
  const db = await demoDatabase();
  const result = await db.query<{ display_name: string; biography: string }>(
    "select display_name, biography from public.publisher_profiles where slug = $1 and status = 'approved'",
    [slug],
  );
  return result.rows[0] ?? null;
}
