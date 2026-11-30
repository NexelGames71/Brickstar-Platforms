import { database } from "@/lib/supabase";
import ReleaseAction from "./ReleaseAction";
import UploadManager from "./UploadManager";

type ReleaseFile = {
  id: string;
  file_name: string;
  format: string;
  size_bytes: number;
  validation_status: string;
  software: { name: string; version: string }[];
};
type Release = {
  id: string;
  product_id: string;
  version: string;
  notes: string;
  status: string;
  feedback: string | null;
  published_at: string | null;
  asset_variants: ReleaseFile[];
};
const fields =
  "id,product_id,version,notes,status,feedback,published_at,asset_variants(id,file_name,format,size_bytes,validation_status,software)";
function Files({ items }: { items: ReleaseFile[] }) {
  if (!items.length) return <p>No files added to this version yet.</p>;
  return (
    <ul>
      {items.map((f) => (
        <li key={f.id}>
          {f.file_name} · {Math.ceil(f.size_bytes / 1024)} KiB ·{" "}
          {f.validation_status.replaceAll("_", " ")}
          {Array.isArray(f.software) && f.software.length > 0 && (
            <>
              {" "}
              ·{" "}
              {f.software
                .map((s) => [s?.name, s?.version].filter(Boolean).join(" "))
                .join(", ")}
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
export async function ReleaseManager({ productId }: { productId: string }) {
  const db = await database();
  const result = await db
    .from("asset_releases")
    .select(fields)
    .eq("product_id", productId)
    .order("created_at", { ascending: false })
    .limit(20);
  if (result.error)
    return <p role="alert">Version management is unavailable.</p>;
  return (
    <section>
      <h3>Versions</h3>
      <ReleaseAction action="save" productId={productId} />
      {(result.data as Release[]).map((r) => (
        <details key={r.id}>
          <summary>
            Version {r.version} · {r.status}
          </summary>
          <p>{r.notes}</p>
          {r.feedback && <p>Moderator feedback · {r.feedback}</p>}
          <Files items={r.asset_variants} />
          {["draft", "rejected"].includes(r.status) && (
            <>
              <ReleaseAction
                action="save"
                productId={productId}
                version={r.version}
                notes={r.notes}
              />
              <UploadManager
                productId={productId}
                releaseId={r.id}
                releaseVersion={r.version}
              />
              <ReleaseAction action="submit" id={r.id} />
            </>
          )}
        </details>
      ))}
    </section>
  );
}
export async function ReleaseReviewQueue() {
  const db = await database();
  const staff = await db.rpc("is_staff");
  if (staff.error || !staff.data) return null;
  const result = await db
    .from("asset_releases")
    .select(fields + ",products(title)")
    .eq("status", "submitted")
    .order("submitted_at")
    .limit(30);
  if (result.error) return <p role="alert">Version reviews are unavailable.</p>;
  return (
    <section>
      <h3>Version reviews</h3>
      {result.data.length === 0 && <p>No versions await review.</p>}
      {(
        result.data as unknown as (Release & { products: { title: string } })[]
      ).map((r) => (
        <article key={r.id}>
          <h4>
            {r.products.title} · {r.version}
          </h4>
          <p>{r.notes}</p>
          <Files items={r.asset_variants} />
          <ReleaseAction action="approve" id={r.id} />
          <ReleaseAction action="reject" id={r.id} />
        </article>
      ))}
    </section>
  );
}
export async function ReleaseHistory({ productId }: { productId: string }) {
  const db = await database();
  const result = await db
    .from("asset_releases")
    .select("id,version,notes,published_at")
    .eq("product_id", productId)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(20);
  if (result.error) return <p role="alert">Version history is unavailable.</p>;
  if (!result.data.length) return null;
  return (
    <section>
      <h3>Release notes</h3>
      {result.data.map((r) => (
        <article key={r.id}>
          <h4>{r.version}</h4>
          <time dateTime={r.published_at}>
            {new Date(r.published_at).toLocaleDateString("en-US", {
              dateStyle: "medium",
              timeZone: "UTC",
            })}
          </time>
          <p>{r.notes}</p>
        </article>
      ))}
    </section>
  );
}
