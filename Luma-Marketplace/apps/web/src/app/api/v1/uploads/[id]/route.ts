import { endpoint, HttpError } from "@/lib/http";
import {
  abortMultipart,
  completeMultipart,
  listParts,
  signPart,
  validatedParts,
} from "@luma/core/storage";
import { partSize } from "@luma/core/storage-contract";
import { z } from "zod";
import { inStorage, ownedSession, transition } from "../_service";

type Context = { params: Promise<{ id: string }> };
const action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status") }),
  z.object({ action: z.literal("part"), number: z.number().int().positive() }),
  z.object({ action: z.literal("finish") }),
  z.object({ action: z.literal("cancel") }),
]);

export function POST(request: Request, context: Context) {
  return endpoint(request, async () => {
    const { db, upload } = await ownedSession((await context.params).id);
    const input = action.parse(await request.json());
    if (input.action === "cancel") {
      if (upload.state !== "cancelled") {
        await transition(db, upload.id, "cancelling");
        if (upload.multipart_id) await inStorage(() => abortMultipart(upload));
        await transition(db, upload.id, "cancelled");
      }
      return { state: "cancelled" };
    }
    if (upload.state === "completed" && input.action !== "part")
      return { state: "completed", parts: [] };
    if (Date.parse(upload.expires_at) <= Date.now())
      throw new HttpError(410, "expired", "This upload has expired.");
    if (!["uploading", "finishing"].includes(upload.state))
      throw new HttpError(
        409,
        "upload_state",
        "This session is no longer accepting file parts.",
      );
    if (input.action === "status") {
      // A completion may already have reached storage before its transaction was acknowledged.
      if (upload.state === "finishing")
        return { state: "finishing", parts: [] };
      const parts = await inStorage(() => listParts(upload));
      return {
        state: upload.state,
        parts: parts
          .filter(
            (p) =>
              p.PartNumber &&
              p.Size === partSize(upload.size_bytes, p.PartNumber),
          )
          .map((p) => p.PartNumber),
      };
    }
    if (input.action === "part")
      return { url: await inStorage(() => signPart(upload, input.number)) };
    if (upload.state === "uploading") {
      await inStorage(async () =>
        validatedParts(upload.size_bytes, await listParts(upload)),
      );
    }
    await transition(db, upload.id, "finishing");
    await inStorage(() => completeMultipart(upload));
    await transition(db, upload.id, "completed");
    return { state: "completed" };
  });
}
