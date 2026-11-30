const maxEntries = 2000;
const maxExpanded = 256 * 1024 * 1024;

function isUncompressedTga(header, bytes) {
  if (header.length < 18 || header[1] !== 0 || (header[17] & 0xc0) !== 0)
    return false;
  const grayscale = header[2] === 3 && header[16] === 8;
  const trueColor = header[2] === 2 && [16, 24, 32].includes(header[16]);
  const pixels = header.readUInt16LE(12) * header.readUInt16LE(14);
  return (
    (grayscale || trueColor) &&
    pixels > 0 &&
    pixels <= 32 * 1024 * 1024 &&
    bytes >= 18 + header[0] + (pixels * header[16]) / 8
  );
}

export function identify(format, header, bytes) {
  const ascii = header.toString("latin1");
  const hex = header.subarray(0, 16).toString("hex");
  const text =
    !header.includes(0) && !header.toString("utf8").includes("\uFFFD");
  const matches = {
    glb:
      ascii.startsWith("glTF") &&
      header.length >= 12 &&
      header.readUInt32LE(4) === 2 &&
      header.readUInt32LE(8) === bytes,
    gltf: text && /^\s*\{/.test(ascii),
    fbx:
      ascii.startsWith("Kaydara FBX Binary") ||
      /^; FBX|FBXHeaderExtension:/.test(ascii),
    obj: text && /^(?:v|vn|vt|f|mtllib|o|g)\s+\S/m.test(ascii),
    dae: text && /<COLLADA\b/.test(ascii),
    usda: ascii.startsWith("#usda "),
    usdc: ascii.startsWith("PXR-USDC"),
    blend: ascii.startsWith("BLENDER"),
    bvh: text && /^\s*HIERARCHY\s+ROOT\s/.test(ascii),
    png: hex.startsWith("89504e470d0a1a0a"),
    tga: isUncompressedTga(header, bytes),
    jpg: hex.startsWith("ffd8ff"),
    jpeg: hex.startsWith("ffd8ff"),
    tif: /^(49492a00|4d4d002a)/.test(hex),
    tiff: /^(49492a00|4d4d002a)/.test(hex),
    exr: hex.startsWith("762f3101"),
    hdr: /^#\?(RADIANCE|RGBE)/.test(ascii),
    dds: ascii.startsWith("DDS "),
    ktx2: hex.startsWith("ab4b5458203230bb0d0a1a0a"),
    wav: /^RIFF[\s\S]{4}WAVE/.test(ascii),
    ogg: ascii.startsWith("OggS"),
    flac: ascii.startsWith("fLaC"),
    mp3: ascii.startsWith("ID3") || /^(fff[ab32]|ffe[32])/.test(hex),
    zip: hex.startsWith("504b0304"),
    usdz: hex.startsWith("504b0304"),
    unitypackage: hex.startsWith("1f8b"),
    uasset: hex.startsWith("c1832a9e"),
    js: text,
    ts: text,
    cs: text,
    gd: text,
    py: text,
    lua: text,
  };
  if (format === "usd") return matches.usda || matches.usdc;
  return Object.hasOwn(matches, format) && matches[format] === true;
}

export function archiveBudget() {
  const seen = new Set();
  let declared = 0;
  let expanded = 0;
  return {
    entry(name, bytes) {
      const path = name.replace(/\/$/, "");
      if (
        !path ||
        path.length > 240 ||
        /[\\:\x00-\x1f\x7f]/.test(path) ||
        path
          .split("/")
          .some(
            (s) =>
              !s ||
              s === "." ||
              s === ".." ||
              /[. ]$/.test(s) ||
              /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(s),
          ) ||
        /\.(zip|usdz|unitypackage|7z|rar|tar|gz|bz2|xz|cab|iso)$/i.test(path)
      )
        throw new Error("archive_entry");
      const key = path.normalize("NFC").toLowerCase();
      if (
        seen.has(key) ||
        seen.size >= maxEntries ||
        !Number.isSafeInteger(bytes) ||
        bytes < 0 ||
        bytes > maxExpanded
      )
        throw new Error("archive_limit");
      seen.add(key);
      declared += bytes;
      if (declared > maxExpanded) throw new Error("archive_limit");
    },
    chunk(bytes) {
      expanded += bytes;
      if (expanded > maxExpanded) throw new Error("archive_limit");
    },
  };
}
