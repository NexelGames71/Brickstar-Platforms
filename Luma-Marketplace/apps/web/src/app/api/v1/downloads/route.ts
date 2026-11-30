import { z } from "zod";
import { endpoint } from "@/lib/http";
import { deliver } from "@luma/core/storage";
import { assetContext, checkDb, inStorage } from "../uploads/_service";

export function POST(request: Request) {
  return endpoint(request, async () => {
    const { db } = await assetContext();
    const { variantId } = z
      .object({ variantId: z.uuid() })
      .strict()
      .parse(await request.json());
    const { data, error } = await db.rpc("authorize_asset_download", {
      p_id: variantId,
    });
    checkDb(error);
    return {
      url: await inStorage(() => deliver(variantId, data)),
      expiresIn: 60,
    };
  });
}
