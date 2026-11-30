import { database } from "@/lib/supabase";
import { HttpError, requireUser, check as checkDb } from "@/lib/http";
import { IncompleteUpload, StorageUnavailable } from "@luma/core/storage";
import { z } from "zod";

export type Database = Awaited<ReturnType<typeof database>>;

export { checkDb };

export async function assetContext() {
  const db = await database();
  const user = await requireUser(db);
  return { db, user };
}

export async function inStorage<T>(fn: () => Promise<T>) {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (error instanceof IncompleteUpload || error instanceof RangeError)
      throw new HttpError(409, "parts_incomplete", error.message);
    if (error instanceof StorageUnavailable)
      throw new HttpError(503, "storage_unavailable", error.message);
    throw new HttpError(
      503,
      "storage_unavailable",
      "Private storage could not complete the request. Retry shortly.",
    );
  }
}

export async function ownedSession(id: string) {
  z.uuid().parse(id);
  const { db, user } = await assetContext();
  const session = await db
    .from("upload_sessions")
    .select("id,owner_id,multipart_id,object_key,state,expires_at")
    .eq("owner_id", user.id)
    .eq("id", id)
    .maybeSingle();
  checkDb(session.error);
  if (!session.data)
    throw new HttpError(404, "missing_upload", "Upload unavailable.");
  const variant = await db
    .from("asset_variants")
    .select("size_bytes")
    .eq("id", id)
    .single();
  checkDb(variant.error);
  if (!variant.data)
    throw new HttpError(404, "missing_variant", "File unavailable.");
  return {
    db,
    upload: { ...session.data, size_bytes: Number(variant.data.size_bytes) },
  };
}

export async function transition(
  db: Database,
  id: string,
  state: string,
  multipart?: string,
) {
  const result = await db.rpc("transition_upload", {
    p_id: id,
    p_to: state,
    p_multipart: multipart ?? null,
  });
  checkDb(result.error);
}
