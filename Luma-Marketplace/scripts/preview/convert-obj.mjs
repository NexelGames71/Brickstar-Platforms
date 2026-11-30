import { Buffer } from "node:buffer";

export const MAX_OBJ_BYTES = 2 * 1024 * 1024;
const MAX_VERTICES = 100_000;
const MAX_FACES = 150_000;
const TARGET_TRIANGLES = 12_000;

/** Read OBJ geometry only. Material libraries, textures, includes and shell
 * operations are never opened. Only the new display mesh leaves this function. */
export function convertObj(source) {
  if (source.byteLength > MAX_OBJ_BYTES) throw new Error("OBJ exceeds 2 MiB.");
  const text = new TextDecoder("utf-8", { fatal: true }).decode(source);
  const positions = [],
    triangles = [];
  for (const raw of text.split("\n")) {
    if (raw.length > 4096) throw new Error("OBJ line exceeds 4 KiB.");
    const line = raw.split("#", 1)[0].trim();
    if (!line) continue;
    const [kind, ...fields] = line.split(/\s+/);
    if (kind === "v") {
      const point = fields.map(Number);
      if (
        positions.length >= MAX_VERTICES ||
        point.length !== 3 ||
        point.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e7)
      )
        throw new Error("Invalid OBJ vertex.");
      positions.push(point);
    } else if (kind === "f") {
      if (
        fields.length < 3 ||
        fields.length > 32 ||
        triangles.length + fields.length - 2 > MAX_FACES
      )
        throw new Error("OBJ face exceeds the geometry limits.");
      const indices = fields.map((token) => {
        if (!/^-?[1-9]\d*(?:\/(?:-?[1-9]\d*)?(?:\/-?[1-9]\d*)?)?$/.test(token))
          throw new Error("Invalid OBJ face index.");
        const i = Number(token.split("/", 1)[0]);
        const index = i > 0 ? i - 1 : positions.length + i;
        if (
          !Number.isSafeInteger(index) ||
          index < 0 ||
          index >= positions.length
        )
          throw new Error("OBJ face index is out of bounds.");
        return index;
      });
      for (let i = 2; i < indices.length; i++)
        triangles.push([indices[0], indices[i - 1], indices[i]]);
    } else if (
      !["vn", "vt", "g", "o", "s", "usemtl", "mtllib"].includes(kind)
    ) {
      throw new Error("Unsupported OBJ directive.");
    }
  }
  if (!triangles.length) throw new Error("OBJ contains no faces.");
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (const face of triangles)
    for (const index of face)
      for (let axis = 0; axis < 3; axis++) {
        min[axis] = Math.min(min[axis], positions[index][axis]);
        max[axis] = Math.max(max[axis], positions[index][axis]);
      }
  const extent = Math.max(...max.map((n, i) => n - min[i]));
  if (!extent) throw new Error("OBJ bounds are empty.");
  const center = min.map((n, i) => (n + max[i]) / 2);
  const result = [],
    normals = [];
  const bounds = { min: [1, 1, 1], max: [-1, -1, -1] };
  const count = Math.min(TARGET_TRIANGLES, triangles.length);
  for (let t = 0; t < count; t++) {
    const tri = triangles[Math.floor((t * triangles.length) / count)].map(
      (index) =>
        positions[index].map(
          (v, i) => Math.round(((v - center[i]) / extent) * 2048) / 1024,
        ),
    );
    const a = tri[1].map((x, i) => x - tri[0][i]),
      b = tri[2].map((x, i) => x - tri[0][i]);
    const normal = [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
    const length = Math.hypot(...normal);
    if (!length) continue;
    for (const point of tri) {
      result.push(...point);
      normals.push(...normal.map((n) => n / length));
      for (let i = 0; i < 3; i++) {
        bounds.min[i] = Math.min(bounds.min[i], point[i]);
        bounds.max[i] = Math.max(bounds.max[i], point[i]);
      }
    }
  }
  if (!result.length) throw new Error("OBJ contains no displayable area.");
  const binary = Buffer.alloc(result.length * 8);
  for (let i = 0; i < result.length; i++) {
    binary.writeFloatLE(result[i], i * 4);
    binary.writeFloatLE(normals[i], (result.length + i) * 4);
  }
  const commonAccessor = {
    componentType: 5126,
    count: result.length / 3,
    type: "VEC3",
  };
  const metadata = {
    asset: { version: "2.0", generator: "Luma geometry preview" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [
      { primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, material: 0 }] },
    ],
    materials: [
      {
        name: "Preview clay",
        doubleSided: true,
        pbrMetallicRoughness: {
          baseColorFactor: [0.64, 0.59, 0.8, 1],
          metallicFactor: 0.08,
          roughnessFactor: 0.7,
        },
      },
    ],
    buffers: [{ byteLength: binary.length }],
    bufferViews: [
      { buffer: 0, byteLength: binary.length / 2 },
      {
        buffer: 0,
        byteOffset: binary.length / 2,
        byteLength: binary.length / 2,
      },
    ],
    accessors: [
      { ...commonAccessor, bufferView: 0, ...bounds },
      { ...commonAccessor, bufferView: 1 },
    ],
  };
  const json = Buffer.from(JSON.stringify(metadata));
  const padded = Buffer.alloc(Math.ceil(json.length / 4) * 4, 0x20);
  json.copy(padded);
  const output = Buffer.alloc(28 + padded.length + binary.length);
  output.writeUInt32LE(0x46546c67, 0);
  output.writeUInt32LE(2, 4);
  output.writeUInt32LE(output.length, 8);
  output.writeUInt32LE(padded.length, 12);
  output.writeUInt32LE(0x4e4f534a, 16);
  padded.copy(output, 20);
  output.writeUInt32LE(binary.length, 20 + padded.length);
  output.writeUInt32LE(0x004e4942, 24 + padded.length);
  binary.copy(output, 28 + padded.length);
  return output;
}
