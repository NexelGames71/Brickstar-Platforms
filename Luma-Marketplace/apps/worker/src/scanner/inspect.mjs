import { open, stat, readFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Transform } from "node:stream";
import { createGunzip } from "node:zlib";
import * as yauzl from "yauzl";
import tar from "tar-stream";
import { identify, archiveBudget } from "./format.mjs";

async function consume(stream, budget) {
  const prefix = [];
  let remaining = 512;
  for await (const data of stream) {
    budget.chunk(data.length);
    if (remaining) {
      const piece = data.subarray(0, remaining);
      prefix.push(piece);
      remaining -= piece.length;
    }
  }
  const magic = Buffer.concat(prefix);
  if (
    /^(504b0304|377abcaf271c|52617221|1f8b|425a68|fd377a585a00)/.test(
      magic.toString("hex"),
    ) ||
    magic.toString("ascii", 257, 262) === "ustar"
  )
    throw new Error("nested_archive");
}

async function inspectZip(path, format) {
  const budget = archiveBudget();
  const zip = await yauzl.openPromise(path, { strictFileNames: true });
  let usd = false;
  try {
    for await (const entry of zip.eachEntry()) {
      const mode = (entry.externalFileAttributes >>> 16) & 0o170000;
      if (
        entry.generalPurposeBitFlag & 1 ||
        ![0, 0o040000, 0o100000].includes(mode) ||
        ![0, 8].includes(entry.compressionMethod)
      )
        throw new Error("archive_entry");
      budget.entry(entry.fileName, entry.uncompressedSize);
      if (!entry.fileName.endsWith("/"))
        await consume(await zip.openReadStreamPromise(entry), budget);
      if (/\.(usd|usda|usdc)$/i.test(entry.fileName)) usd = true;
    }
    if (format === "usdz" && !usd) throw new Error("invalid_usdz");
  } finally {
    zip.close();
  }
}

async function inspectUnity(path) {
  const budget = archiveBudget();
  let asset = false;
  let total = 0;
  const guard = new Transform({
    transform(data, _encoding, callback) {
      total += data.length;
      callback(
        total > 260 * 1024 * 1024 ? new Error("archive_limit") : null,
        data,
      );
    },
  });
  const extract = tar.extract();
  extract.on("entry", (header, stream, next) => {
    (async () => {
      if (!["file", "directory"].includes(header.type))
        throw new Error("archive_entry");
      budget.entry(header.name, header.size);
      if (/^[a-f\d]{32}\/asset$/i.test(header.name)) asset = true;
      await consume(stream, budget);
    })().then(next, (error) => extract.destroy(error));
  });
  await pipeline(createReadStream(path), createGunzip(), guard, extract);
  if (!asset) throw new Error("invalid_package");
}

async function inspect(path, format) {
  const { size } = await stat(path);
  const file = await open(path, "r");
  const header = Buffer.alloc(Math.min(size, 65536));
  try {
    await file.read(header, 0, header.length, 0);
  } finally {
    await file.close();
  }
  if (!identify(format, header, size)) throw new Error("format_mismatch");
  if (format === "zip" || format === "usdz") await inspectZip(path, format);
  if (format === "unitypackage") await inspectUnity(path);
  if (format === "gltf") {
    if (size > 8 * 1024 * 1024) throw new Error("gltf_limit");
    const document = JSON.parse(await readFile(path, "utf8"));
    if (document.asset?.version !== "2.0") throw new Error("gltf_version");
  }
}
try {
  await inspect(process.argv[2], process.argv[3]);
} catch {
  process.exitCode = 4;
}
