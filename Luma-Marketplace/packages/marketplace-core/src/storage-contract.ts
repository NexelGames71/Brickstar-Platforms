import { z } from "zod";

export const PART_BYTES = 8 * 1024 * 1024;
export const MAX_FILE_BYTES = 128 * 1024 * 1024;
export const formats = [
  "fbx",
  "obj",
  "glb",
  "gltf",
  "usd",
  "usda",
  "usdc",
  "usdz",
  "dae",
  "lumapack",
  "blend",
  "unitypackage",
  "zip",
  "png",
  "jpg",
  "jpeg",
  "tga",
  "tif",
  "tiff",
  "exr",
  "hdr",
  "dds",
  "ktx2",
  "bvh",
  "wav",
  "mp3",
  "ogg",
  "flac",
  "gd",
  "lua",
  "js",
  "ts",
  "cs",
  "py",
  "uasset",
] as const;

export const formatSchema = z.enum(formats);
export type AssetFormat = z.infer<typeof formatSchema>;

export function formatFromName(name: string): AssetFormat | undefined {
  if (
    !/^[a-zA-Z0-9][a-zA-Z0-9 _().-]{0,158}\.[a-zA-Z0-9]+$/.test(name) ||
    name.includes("..")
  )
    return;
  const parsed = formatSchema.safeParse(
    name.slice(name.lastIndexOf(".") + 1).toLowerCase(),
  );
  return parsed.success ? parsed.data : undefined;
}

export const uploadInput = z
  .object({
    productId: z.uuid(),
    releaseId: z.uuid().optional(),
    filename: z
      .string()
      .max(160)
      .refine(
        (name) => !!formatFromName(name),
        "Choose a supported filename and format.",
      ),
    size: z.number().int().positive().max(MAX_FILE_BYTES),
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
    version: z.string().trim().min(1).max(64),
    software: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(80),
          version: z.string().trim().max(80),
        }),
      )
      .min(1)
      .max(16),
    dependencies: z
      .array(z.string().trim().min(1).max(120))
      .max(20)
      .default([]),
  })
  .strict();

export function partSize(bytes: number, number: number) {
  if (
    !Number.isSafeInteger(bytes) ||
    bytes < 1 ||
    bytes > MAX_FILE_BYTES ||
    !Number.isInteger(number) ||
    number < 1 ||
    number > Math.ceil(bytes / PART_BYTES)
  ) {
    throw new RangeError("Invalid upload part.");
  }
  return Math.min(PART_BYTES, bytes - (number - 1) * PART_BYTES);
}
