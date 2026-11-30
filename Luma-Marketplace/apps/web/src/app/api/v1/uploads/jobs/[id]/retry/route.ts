import { z } from "zod";
import { endpoint } from "@/lib/http";
import { assetContext, checkDb } from "../../../_service";

export function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return endpoint(request, async () => {
    const { db } = await assetContext();
    const id = z.uuid().parse((await context.params).id);
    const result = await db.rpc("retry_asset_check", { p_id: id });
    checkDb(result.error);
    return { state: "pending" };
  });
}
