import { open, link, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { convertObj, MAX_OBJ_BYTES } from "./convert-obj.mjs";

// The container receives only an approved source file and an empty staging mount.
const input = await open("/input/source.obj", "r");
let bytes;
try {
  const { size } = await input.stat();
  if (size <= 0 || size > MAX_OBJ_BYTES)
    throw new Error("Invalid OBJ file size.");
  bytes = Buffer.alloc(size);
  let offset = 0;
  while (offset < size) {
    const { bytesRead } = await input.read(
      bytes,
      offset,
      size - offset,
      offset,
    );
    if (!bytesRead) throw new Error("Incomplete OBJ read.");
    offset += bytesRead;
  }
} finally {
  await input.close();
}
const output = convertObj(bytes);
const staging = join("/output", randomUUID() + ".partial");
const handle = await open(staging, "wx", 0o600);
try {
  try {
    await handle.writeFile(output);
    await handle.sync();
  } finally {
    await handle.close();
  }
  // A hard link publishes complete output without replacing an existing derivative.
  await link(staging, "/output/preview.glb");
} finally {
  await unlink(staging);
}
