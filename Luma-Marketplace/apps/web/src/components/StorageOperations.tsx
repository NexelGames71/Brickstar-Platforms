import { database } from "@/lib/supabase";
import ScanRetry from "./ScanRetry";
const gib = (n: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
    n / 1024 ** 3,
  ) + " GiB";

export default async function StorageOperations() {
  const db = await database();
  const summary = await db.rpc("storage_overview");
  if (summary.error)
    return <p role="alert">Storage statistics are unavailable.</p>;
  const jobs = await db
    .from("asset_processing_jobs")
    .select("id,state,error_code,attempts,asset_variants(file_name)")
    .in("state", ["failed", "rejected"])
    .order("updated_at", { ascending: false })
    .limit(30);
  const stats = summary.data;
  return (
    <section>
      <h3>Asset processing</h3>
      <dl>
        <dt>Publisher quota used</dt>
        <dd>{gib(stats.reserved_bytes)}</dd>
        <dt>Verified delivery bytes</dt>
        <dd>{gib(stats.verified_bytes)}</dd>
        <dt>Files in quarantine</dt>
        <dd>{stats.quarantined_files}</dd>
        <dt>Failed jobs</dt>
        <dd>{stats.failed_jobs}</dd>
      </dl>
      {jobs.error ? (
        <p role="alert">Job history is unavailable.</p>
      ) : !jobs.data.length ? (
        <p>No failed or rejected files.</p>
      ) : (
        <ul>
          {(
            jobs.data as unknown as {
              id: string;
              state: string;
              error_code: string;
              attempts: number;
              asset_variants: { file_name: string };
            }[]
          ).map((j) => (
            <li key={j.id}>
              {j.asset_variants.file_name} ·{" "}
              {j.error_code?.replaceAll("_", " ")} · {j.attempts} attempts
              {j.state === "failed" && <ScanRetry id={j.id} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
