import { z } from "zod";

export const MAX_PREVIEW_BYTES = 12 * 1024 * 1024;
const MAX_JSON_BYTES = 512 * 1024;
const MAX_VERTICES = 250_000;
const MAX_TRIANGLES = 350_000;
const MAX_IMAGE_PIXELS = 4_194_304;

export function isPreviewPath(value: string): boolean {
  return /^\/previews\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.glb$/.test(value);
}

const index = z.number().int().nonnegative().max(16_777_216);
const value = z.number().finite().min(-1e7).max(1e7);
const name = z.string().max(200).optional();
const vec = (length: number) => z.array(value).length(length);
const color = (length: number) =>
  z.array(z.number().min(0).max(1)).length(length);
const textureRef = z.strictObject({ index, texCoord: z.literal(0).optional() });

/** The converter target is intentionally narrower than glTF. Unknown extensions,
 * external resources and sparse data cannot reach GLTFLoader. */
const derivative = z.strictObject({
  asset: z.strictObject({
    version: z.literal("2.0"),
    generator: name,
    copyright: name,
  }),
  scene: z.literal(0).optional(),
  scenes: z
    .array(z.strictObject({ name, nodes: z.array(index).max(256) }))
    .length(1),
  nodes: z
    .array(
      z.strictObject({
        name,
        mesh: index.optional(),
        translation: vec(3).optional(),
        rotation: vec(4).optional(),
        scale: vec(3).optional(),
        matrix: vec(16).optional(),
        children: z.array(index).max(256).optional(),
      }),
    )
    .min(1)
    .max(256),
  buffers: z.array(z.strictObject({ byteLength: index, name })).length(1),
  bufferViews: z
    .array(
      z.strictObject({
        buffer: z.literal(0),
        byteOffset: index.optional(),
        byteLength: index,
        name,
        byteStride: z.number().int().min(4).max(252).optional(),
        target: z.union([z.literal(34962), z.literal(34963)]).optional(),
      }),
    )
    .min(1)
    .max(1024),
  accessors: z
    .array(
      z.strictObject({
        bufferView: index,
        byteOffset: index.optional(),
        componentType: index,
        count: index,
        type: z.enum(["SCALAR", "VEC2", "VEC3", "VEC4"]),
        min: z.array(value).max(4).optional(),
        max: z.array(value).max(4).optional(),
        normalized: z.boolean().optional(),
        name,
      }),
    )
    .min(1)
    .max(1024),
  meshes: z
    .array(
      z.strictObject({
        name,
        primitives: z
          .array(
            z.strictObject({
              attributes: z.strictObject({
                POSITION: index,
                NORMAL: index.optional(),
                TEXCOORD_0: index.optional(),
                COLOR_0: index.optional(),
                TANGENT: index.optional(),
              }),
              indices: index.optional(),
              material: index.optional(),
              mode: z.literal(4).optional(),
            }),
          )
          .min(1)
          .max(32),
      }),
    )
    .min(1)
    .max(128),
  materials: z
    .array(
      z.strictObject({
        name,
        doubleSided: z.boolean().optional(),
        alphaMode: z.enum(["OPAQUE", "MASK", "BLEND"]).optional(),
        alphaCutoff: value.optional(),
        emissiveFactor: color(3).optional(),
        emissiveTexture: textureRef.optional(),
        pbrMetallicRoughness: z
          .strictObject({
            baseColorFactor: color(4).optional(),
            metallicFactor: z.number().min(0).max(1).optional(),
            roughnessFactor: z.number().min(0).max(1).optional(),
            baseColorTexture: textureRef.optional(),
            metallicRoughnessTexture: textureRef.optional(),
          })
          .optional(),
      }),
    )
    .max(64)
    .optional(),
  textures: z
    .array(z.strictObject({ name, source: index, sampler: index.optional() }))
    .max(16)
    .optional(),
  images: z
    .array(
      z.strictObject({
        name,
        bufferView: index,
        mimeType: z.literal("image/png"),
      }),
    )
    .max(8)
    .optional(),
  samplers: z
    .array(
      z.strictObject({
        name,
        magFilter: index.optional(),
        minFilter: index.optional(),
        wrapS: index.optional(),
        wrapT: index.optional(),
      }),
    )
    .max(16)
    .optional(),
  animations: z
    .array(
      z.strictObject({
        name,
        channels: z
          .array(
            z.strictObject({
              sampler: index,
              target: z.strictObject({
                node: index,
                path: z.enum(["translation", "rotation", "scale"]),
              }),
            }),
          )
          .max(64),
        samplers: z
          .array(
            z.strictObject({
              input: index,
              output: index,
              interpolation: z.enum(["LINEAR", "STEP"]).optional(),
            }),
          )
          .max(64),
      }),
    )
    .max(8)
    .optional(),
});

function requireSafe(condition: unknown): asserts condition {
  if (!condition)
    throw new Error("This file does not meet the interactive preview limits.");
}

function pngPixels(bytes: DataView) {
  requireSafe(
    bytes.byteLength >= 33 &&
      bytes.getUint32(0) === 0x89504e47 &&
      bytes.getUint32(4) === 0x0d0a1a0a,
  );
  requireSafe(bytes.getUint32(8) === 13 && bytes.getUint32(12) === 0x49484452);
  const width = bytes.getUint32(16),
    height = bytes.getUint32(20);
  requireSafe(width > 0 && width <= 2048 && height > 0 && height <= 2048);
  let chunks = 0;
  for (let offset = 8; offset < bytes.byteLength;) {
    requireSafe(++chunks <= 8192 && offset + 12 <= bytes.byteLength);
    const size = bytes.getUint32(offset),
      type = bytes.getUint32(offset + 4);
    // Reject animation and embedded metadata. Generated derivatives target basic PNG.
    requireSafe(
      [
        0x49484452, 0x49444154, 0x49454e44, 0x504c5445, 0x74524e53, 0x73524742,
        0x67414d41,
      ].includes(type),
    );
    requireSafe(offset === 8 || type !== 0x49484452);
    offset += 12 + size;
    requireSafe(offset <= bytes.byteLength);
    if (type === 0x49454e44) {
      requireSafe(size === 0 && offset === bytes.byteLength);
      return width * height;
    }
  }
  throw new Error("Incomplete preview texture.");
}

export function validatePreview(buffer: ArrayBuffer) {
  const data = new DataView(buffer);
  requireSafe(
    buffer.byteLength >= 32 && buffer.byteLength <= MAX_PREVIEW_BYTES,
  );
  requireSafe(
    data.getUint32(0, true) === 0x46546c67 &&
      data.getUint32(4, true) === 2 &&
      data.getUint32(8, true) === buffer.byteLength,
  );
  const jsonSize = data.getUint32(12, true),
    binaryHeader = 20 + jsonSize;
  requireSafe(
    jsonSize <= MAX_JSON_BYTES &&
      jsonSize % 4 === 0 &&
      binaryHeader + 8 <= buffer.byteLength &&
      data.getUint32(16, true) === 0x4e4f534a,
  );
  const binarySize = data.getUint32(binaryHeader, true),
    binaryStart = binaryHeader + 8;
  requireSafe(
    binarySize % 4 === 0 &&
      binaryStart + binarySize === buffer.byteLength &&
      data.getUint32(binaryHeader + 4, true) === 0x004e4942,
  );
  const model = derivative.parse(
    JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(
        new Uint8Array(buffer, 20, jsonSize),
      ),
    ),
  );
  const declared = model.buffers[0]!.byteLength;
  requireSafe(declared <= binarySize && binarySize - declared <= 3);
  for (const view of model.bufferViews)
    requireSafe((view.byteOffset ?? 0) + view.byteLength <= declared);
  const components = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const widths: Record<number, number> = {
    5120: 1,
    5121: 1,
    5122: 2,
    5123: 2,
    5125: 4,
    5126: 4,
  };
  let attributeBytes = 0;
  for (const accessor of model.accessors) {
    const view = model.bufferViews[accessor.bufferView],
      width = widths[accessor.componentType];
    requireSafe(
      view &&
        width &&
        accessor.count > 0 &&
        accessor.count <= MAX_TRIANGLES * 3,
    );
    const itemBytes = width * components[accessor.type],
      stride = view.byteStride ?? itemBytes;
    const offset = accessor.byteOffset ?? 0;
    requireSafe(
      stride >= itemBytes &&
        stride % width === 0 &&
        ((view.byteOffset ?? 0) + offset) % width === 0,
    );
    requireSafe(
      offset + (accessor.count - 1) * stride + itemBytes <= view.byteLength,
    );
    attributeBytes += accessor.count * itemBytes;
  }
  requireSafe(attributeBytes <= 32 * 1024 * 1024);
  let vertices = 0,
    triangles = 0,
    draws = 0;
  const visited = new Set<number>();
  function visit(id: number, depth: number) {
    const node = model.nodes[id];
    requireSafe(node && !visited.has(id) && depth < 32);
    visited.add(id);
    if (node.mesh !== undefined) {
      const mesh = model.meshes[node.mesh];
      requireSafe(mesh);
      for (const p of mesh.primitives) {
        const pos = model.accessors[p.attributes.POSITION];
        requireSafe(
          pos &&
            pos.type === "VEC3" &&
            pos.componentType === 5126 &&
            pos.min?.length === 3 &&
            pos.max?.length === 3,
        );
        for (const attribute of Object.values(p.attributes))
          requireSafe(model.accessors[attribute!]?.count === pos.count);
        requireSafe(p.material === undefined || model.materials?.[p.material]);
        const indices =
          p.indices === undefined ? undefined : model.accessors[p.indices];
        requireSafe(
          p.indices === undefined ||
            (indices &&
              indices.type === "SCALAR" &&
              [5121, 5123, 5125].includes(indices.componentType)),
        );
        vertices += pos.count;
        triangles += (indices?.count ?? pos.count) / 3;
        draws++;
      }
    }
    for (const child of node.children ?? []) visit(child, depth + 1);
  }
  for (const root of model.scenes[0]!.nodes) visit(root, 0);
  requireSafe(
    visited.size === model.nodes.length &&
      vertices > 0 &&
      vertices <= MAX_VERTICES &&
      triangles <= MAX_TRIANGLES &&
      draws <= 256,
  );
  const pixels = (model.images ?? []).map((image) => {
    const view = model.bufferViews[image.bufferView];
    requireSafe(view);
    return pngPixels(
      new DataView(
        buffer,
        binaryStart + (view.byteOffset ?? 0),
        view.byteLength,
      ),
    );
  });
  let decodedPixels = 0;
  for (const texture of model.textures ?? []) {
    const count = pixels[texture.source];
    requireSafe(
      count &&
        (texture.sampler === undefined || model.samplers?.[texture.sampler]),
    );
    decodedPixels += count;
  }
  requireSafe(decodedPixels <= MAX_IMAGE_PIXELS);
  let keyframes = 0;
  for (const clip of model.animations ?? []) {
    for (const channel of clip.channels) {
      const sampler = clip.samplers[channel.sampler];
      requireSafe(sampler && model.nodes[channel.target.node]);
      const times = model.accessors[sampler.input],
        values = model.accessors[sampler.output];
      requireSafe(
        times?.type === "SCALAR" &&
          times.componentType === 5126 &&
          values?.count === times.count &&
          values.componentType === 5126,
      );
      requireSafe(
        values.type === (channel.target.path === "rotation" ? "VEC4" : "VEC3"),
      );
      keyframes += times.count;
    }
  }
  requireSafe(keyframes <= 100_000);
  return { vertices, triangles: Math.floor(triangles), draws };
}
