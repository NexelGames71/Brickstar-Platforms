import { endpoint } from "@/lib/http";
import {
  abortMultipart,
  beginMultipart,
  originalKey,
} from "@luma/core/storage";
import { PART_BYTES, uploadInput } from "@luma/core/storage-contract";
import { assetContext, checkDb, inStorage, transition } from "./_service";

export function POST(request: Request) {
  return endpoint(request, async () => {
    const { db } = await assetContext();
    const input = uploadInput.parse(await request.json());
    const reserved = await db.rpc("reserve_asset", {
      p_product: input.productId,
      p_name: input.filename,
      p_size: input.size,
      p_hash: input.sha256,
      p_version: input.version,
      p_software: input.software,
      p_dependencies: input.dependencies,
      p_release: input.releaseId ?? null,
    });
    checkDb(reserved.error);
    const id: string = reserved.data;
    let multipart: string | undefined;
    try {
      multipart = await inStorage(() => beginMultipart(id));
      await transition(db, id, "uploading", multipart);
      return { id, partBytes: PART_BYTES };
    } catch (error) {
      await transition(db, id, "cancelling");
      if (multipart)
        await inStorage(() =>
          abortMultipart({
            id,
            object_key: originalKey(id),
            multipart_id: multipart!,
            size_bytes: input.size,
          }),
        );
      await transition(db, id, "cancelled");
      throw error;
    }
  });
}
