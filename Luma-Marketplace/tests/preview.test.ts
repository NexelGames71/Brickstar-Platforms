import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  isPreviewPath,
  validatePreview,
} from "../apps/web/src/components/preview/validate";

const glb = readFileSync(
  new URL("../apps/web/public/previews/orbital-relay.glb", import.meta.url),
);
const headerSize = 20;
const jsonEnd = headerSize + glb.readUInt32LE(12);
const model = JSON.parse(glb.subarray(headerSize, jsonEnd).toString("utf8"));
function encode(metadata: typeof model) {
  const json = Buffer.from(JSON.stringify(metadata));
  const padded = Buffer.alloc(Math.ceil(json.length / 4) * 4, 0x20);
  json.copy(padded);
  const result = Buffer.concat([
    glb.subarray(0, headerSize),
    padded,
    glb.subarray(jsonEnd),
  ]);
  result.writeUInt32LE(result.length, 8);
  result.writeUInt32LE(padded.length, 12);
  return Uint8Array.from(result).buffer;
}

describe("interactive preview policy", () => {
  it("allows the shipped derivative and its animation", () => {
    expect(validatePreview(Uint8Array.from(glb).buffer).triangles).toBe(13_536);
  });
  it.each(["/previews/orbital-relay.glb", "/previews/approved/relay_v2.glb"])(
    "accepts %s",
    (path) => expect(isPreviewPath(path)).toBe(true),
  );
  it.each([
    "https://example.test/a.glb",
    "//example.test/model.glb",
    "/previews/../private/a.glb",
    "/previews/a%2Fb.glb",
    "/previews/a.glb?secret=123",
    "/api/v1/downloads/a.glb",
  ])("rejects %s", (path) => expect(isPreviewPath(path)).toBe(false));
  it("requires exact GLB file length", () =>
    expect(() =>
      validatePreview(Uint8Array.from(glb.subarray(0, -1)).buffer),
    ).toThrow());
  it("excludes external buffers, images and extension payloads", () => {
    for (const value of [
      { ...model, buffers: [{ ...model.buffers[0], uri: "asset.bin" }] },
      { ...model, images: [{ uri: "texture.png" }] },
      { ...model, extensionsUsed: ["KHR_draco_mesh_compression"] },
    ])
      expect(() => validatePreview(encode(value))).toThrow();
  });
  it("rejects counts and views outside the binary chunk", () => {
    expect(() =>
      validatePreview(
        encode({
          ...model,
          accessors: [
            { ...model.accessors[0], count: 10_000_000 },
            ...model.accessors.slice(1),
          ],
        }),
      ),
    ).toThrow();
    expect(() =>
      validatePreview(
        encode({
          ...model,
          bufferViews: [
            { ...model.bufferViews[0], byteOffset: 999_999 },
            ...model.bufferViews.slice(1),
          ],
        }),
      ),
    ).toThrow();
  });
  it("detects repeated references in the scene tree", () => {
    const nodes = structuredClone(model.nodes);
    nodes[0].children = [0];
    expect(() => validatePreview(encode({ ...model, nodes }))).toThrow();
  });
  it("validates embedded image signatures before decoding", () => {
    expect(() =>
      validatePreview(
        encode({
          ...model,
          images: [{ bufferView: 0, mimeType: "image/png" }],
        }),
      ),
    ).toThrow();
  });
});
