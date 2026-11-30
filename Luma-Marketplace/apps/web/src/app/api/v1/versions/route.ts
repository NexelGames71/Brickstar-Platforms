import { z } from "zod";
import { endpoint, HttpError } from "@/lib/http";
import { assetContext, checkDb } from "../uploads/_service";

const input = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("save"),
    productId: z.uuid(),
    version: z.string().trim().min(1).max(64),
    notes: z.string().trim().min(4).max(3000),
  }),
  z.object({ action: z.enum(["submit", "approve"]), id: z.uuid() }),
  z.object({
    action: z.literal("reject"),
    id: z.uuid(),
    feedback: z.string().trim().min(4).max(2000),
  }),
]);
export function POST(request: Request) {
  return endpoint(request, async () => {
    const { db } = await assetContext();
    const entry = input.parse(await request.json());
    const result =
      entry.action === "save"
        ? await db.rpc("save_asset_release", {
            p_product: entry.productId,
            p_version: entry.version,
            p_notes: entry.notes,
          })
        : await db.rpc("review_asset_release", {
            p_id: entry.id,
            p_action: entry.action,
            p_feedback: entry.action === "reject" ? entry.feedback : null,
          });
    if (result.error?.code === "55000")
      throw new HttpError(
        409,
        "release_state",
        "Check the version, review status and outstanding file checks.",
      );
    checkDb(result.error);
    return {
      saved: true,
      id: entry.action === "save" ? result.data : entry.id,
    };
  });
}
