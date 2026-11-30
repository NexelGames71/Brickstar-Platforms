import { createClient } from "@supabase/supabase-js";
import { Queue, Worker, type Job } from "bullmq";
import { z } from "zod";
import { abortMultipart, promote, readQuarantine } from "@luma/core/storage";

const config = z
  .object({
    SUPABASE_URL: z.url(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(16),
    REDIS_URL: z.url(),
    ASSET_SCANNER_URL: z.url(),
    ASSET_SCANNER_TOKEN: z.string().min(32),
  })
  .safeParse(process.env);
if (!config.success)
  throw new Error("Configure Supabase, Redis, and the isolated asset scanner.");
const env = config.data;
const redis = new URL(env.REDIS_URL);
if (!["redis:", "rediss:"].includes(redis.protocol))
  throw new Error("Invalid Redis transport.");
const connection = {
  host: redis.hostname,
  port: Number(redis.port || 6379),
  username: decodeURIComponent(redis.username) || undefined,
  password: decodeURIComponent(redis.password) || undefined,
  db: Number(redis.pathname.slice(1) || 0),
  tls: redis.protocol === "rediss:" ? {} : undefined,
};
const db = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const queueName = "asset-verification";
const queue = new Queue(queueName, { connection });
const maximumAttempts = 4;

async function finish(
  id: string,
  state: string,
  reason: string | null,
  attempt: number,
  generation: number,
) {
  const result = await db.rpc("finish_asset_check", {
    p_id: id,
    p_result: state,
    p_reason: reason,
    p_attempt: attempt,
    p_generation: generation,
  });
  if (result.error) throw new Error("job_status_unavailable");
}

async function processAsset(job: Job<{ id: string; generation: number }>) {
  const id = z.uuid().parse(job.data.id);
  const attempt = job.attemptsMade + 1;
  const generation = z.number().int().nonnegative().parse(job.data.generation);
  const result = await db
    .from("asset_variants")
    .select("size_bytes,format,sha256,validation_status")
    .eq("id", id)
    .single();
  if (result.error) throw new Error("asset_database_unavailable");
  if (result.data.validation_status !== "quarantined") return;
  const started = await db
    .from("asset_processing_jobs")
    .update({
      state: "processing",
      attempts: attempt,
      progress: 5,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("generation", generation)
    .in("state", ["pending", "processing"])
    .select("id")
    .maybeSingle();
  if (started.error) throw new Error("job_status_unavailable");
  if (!started.data) return;
  let issue = "validation_dependency_unavailable";
  try {
    const signal = AbortSignal.timeout(185000);
    const file = await readQuarantine(id, signal);
    if (!file.Body || !file.ETag) throw new Error("original_unavailable");
    if (
      file.ContentLength !== Number(result.data.size_bytes) ||
      file.Metadata?.variant !== id
    ) {
      await finish(id, "rejected", "object_mismatch", attempt, generation);
      return;
    }
    const stream = file.Body.transformToWebStream();
    const options: RequestInit & { duplex: "half" } = {
      method: "POST",
      duplex: "half",
      redirect: "error",
      signal,
      headers: {
        authorization: "Bearer " + env.ASSET_SCANNER_TOKEN,
        "content-length": String(file.ContentLength),
        "x-asset-format": result.data.format,
        "x-asset-sha256": result.data.sha256,
      },
      body: stream as ReadableStream<Uint8Array>,
    };
    const response = await fetch(
      new URL("/verify", env.ASSET_SCANNER_URL),
      options,
    );
    const verdict = await response.text();
    if (
      response.status === 422 &&
      [
        "checksum_mismatch",
        "invalid_format_or_archive",
        "scanner_rejected",
      ].includes(verdict)
    ) {
      await finish(id, "rejected", verdict, attempt, generation);
      return;
    }
    if (response.status !== 200 || verdict !== "verified") {
      issue =
        verdict === "format_validator_unavailable"
          ? verdict
          : "scanner_unavailable";
      throw new Error(issue);
    }
    await promote(id, file.ETag);
    await finish(id, "complete", null, attempt, generation);
  } catch {
    if (attempt >= maximumAttempts)
      await finish(id, "failed", issue, attempt, generation);
    throw new Error(issue);
  }
}

const worker = new Worker(queueName, processAsset, {
  connection,
  concurrency: 1,
  lockDuration: 240000,
});
worker.on("error", () =>
  console.error("Asset verification worker connection failed."),
);
queue.on("error", () => console.error("Asset queue connection failed."));
let polling = false;
async function reconcile() {
  if (polling) return;
  polling = true;
  try {
    // The database row and quarantine state are committed together at finalization.
    const pending = await db
      .from("asset_processing_jobs")
      .select("id,generation")
      .in("state", ["pending", "processing"])
      .order("created_at")
      .limit(100);
    if (pending.error) throw new Error("outbox_unavailable");
    for (const { id, generation } of pending.data) {
      const jobId = id + "-" + generation;
      const existing = await queue.getJob(jobId);
      if (existing && (await existing.getState()) === "failed") {
        // Covers exhaustion during a database outage before failure could be recorded.
        await finish(
          id,
          "failed",
          "retry_exhausted",
          existing.attemptsMade,
          generation,
        );
      } else {
        await queue.add(
          "verify",
          { id, generation },
          {
            jobId,
            attempts: maximumAttempts,
            backoff: { type: "exponential", delay: 10000 },
            removeOnComplete: true,
            removeOnFail: { count: 1000 },
          },
        );
      }
    }
    const expired = await db
      .from("upload_sessions")
      .select("id,object_key,multipart_id")
      .lte("expires_at", new Date().toISOString())
      .not("state", "in", "(completed,cancelled)")
      .limit(50);
    if (expired.error) throw new Error("expiry_list_unavailable");
    for (const upload of expired.data) {
      if (upload.multipart_id)
        await abortMultipart({ ...upload, size_bytes: 0 });
      const cancelled = await db.rpc("expire_upload", { p_id: upload.id });
      if (cancelled.error) throw new Error("expiry_update_unavailable");
    }
  } catch {
    console.error(
      "Storage reconciliation needs attention. Pending workloads remain in the database.",
    );
  } finally {
    polling = false;
  }
}
await reconcile();
const interval = setInterval(() => void reconcile(), 15000);
async function shutdown() {
  clearInterval(interval);
  await worker.close();
  await queue.close();
}
process.once("SIGTERM", () => void shutdown());
process.once("SIGINT", () => void shutdown());
