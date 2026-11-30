import { afterEach, describe, expect, it, vi } from "vitest";
import {
  formatFromName,
  PART_BYTES,
  partSize,
  uploadInput,
} from "../packages/marketplace-core/src/storage-contract";
import {
  signPart,
  validatedParts,
  deliver,
} from "../packages/marketplace-core/src/storage";
import { identify, archiveBudget } from "../apps/worker/src/scanner/format.mjs";

afterEach(() => vi.unstubAllEnvs());
describe("multipart protocol", () => {
  it("validates every part number, size and ETag", () => {
    const bytes = PART_BYTES + 1;
    expect(partSize(bytes, 2)).toBe(1);
    expect(() => partSize(bytes, 3)).toThrow();
    expect(() =>
      validatedParts(bytes, [{ PartNumber: 1, Size: 1, ETag: "first" }]),
    ).toThrow();
    expect(
      validatedParts(bytes, [
        { PartNumber: 1, Size: PART_BYTES, ETag: "first" },
        { PartNumber: 2, Size: 1, ETag: "last" },
      ]),
    ).toHaveLength(2);
  });
  it("limits signed PUT length, key, part number, session and expiry", async () => {
    vi.stubEnv("R2_ACCOUNT_ID", "a".repeat(32));
    vi.stubEnv("R2_ACCESS_KEY_ID", "fixture");
    vi.stubEnv("R2_SECRET_ACCESS_KEY", "fixture-local");
    vi.stubEnv("R2_PRIVATE_BUCKET", "assets");
    const url = new URL(
      await signPart(
        {
          id: "sample",
          size_bytes: 1,
          object_key: "originals/sample",
          multipart_id: "fixture",
        },
        1,
      ),
    );
    expect(decodeURIComponent(url.pathname)).toContain("originals/sample");
    expect(url.searchParams.get("X-Amz-SignedHeaders")?.split(";")).toContain(
      "content-length",
    );
    expect(url.searchParams.get("X-Amz-Expires")).toBe("300");
    expect(url.searchParams.get("partNumber")).toBe("1");
    expect(url.searchParams.get("uploadId")).toBe("fixture");
    const download = new URL(await deliver("sample", "asset.glb"));
    expect(download.pathname).toContain("published/sample");
    expect(download.searchParams.get("X-Amz-Expires")).toBe("60");
  });
  it("requires explicit compatibility and rejects unsafe names", () => {
    expect(formatFromName("Test vehicle v2.GLB")).toBe("glb");
    expect(formatFromName("../asset.glb")).toBeUndefined();
    expect(formatFromName("asset.bin")).toBeUndefined();
    expect(
      uploadInput.safeParse({ filename: "asset.glb", size: 8 }).success,
    ).toBe(false);
  });
});
describe("isolated scanner limits", () => {
  it("checks binary signatures independently of filenames", () => {
    expect(identify("png", Buffer.from("89504e470d0a1a0a", "hex"), 8)).toBe(
      true,
    );
    expect(identify("glb", Buffer.from("not a binary model"), 18)).toBe(false);
  });
  it("enforces portable archive paths, expansion limits and unique entries", () => {
    for (const name of [
      "../model",
      "assets/../model",
      "C:/file",
      "/tmp/model",
      "assets/cOn.txt",
      "a//b",
    ]) {
      expect(() => archiveBudget().entry(name, 1)).toThrow();
    }
    const budget = archiveBudget();
    budget.entry("Models/Gear.glb", 1);
    expect(() => budget.entry("models/gear.glb", 1)).toThrow();
    expect(() => budget.entry("payload.zip", 5)).toThrow();
    expect(() => budget.chunk(300 * 1024 * 1024)).toThrow();
  });
});
