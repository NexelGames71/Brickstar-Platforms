import { createServer } from "node:http";
import { createHash, timingSafeEqual } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { Transform } from "node:stream";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const secret = process.env.ASSET_SCANNER_TOKEN;
if (!secret || secret.length < 32)
  throw new Error("Configure a scanner credential of at least 32 characters.");
const credential = createHash("sha256")
  .update("Bearer " + secret)
  .digest();
const inspector = fileURLToPath(new URL("./inspect.mjs", import.meta.url));
let busy = false;
function run(command, args, signal) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: "ignore",
      signal,
      killSignal: "SIGKILL",
      env: { PATH: process.env.PATH, LANG: "C" },
    });
    child.once("error", reject);
    child.once("exit", (code) => resolve(code));
  });
}

const server = createServer(async (req, res) => {
  if (req.method !== "POST" || req.url !== "/verify") {
    res.writeHead(404).end();
    return;
  }
  if (
    !timingSafeEqual(
      credential,
      createHash("sha256")
        .update(req.headers.authorization ?? "")
        .digest(),
    )
  ) {
    res.writeHead(403).end();
    return;
  }
  if (busy) {
    res.writeHead(429).end();
    return;
  }
  const size = Number(req.headers["content-length"]),
    format = req.headers["x-asset-format"],
    hash = req.headers["x-asset-sha256"];
  if (
    !Number.isSafeInteger(size) ||
    size < 1 ||
    size > 134217728 ||
    typeof format !== "string" ||
    !/^[a-z0-9]{1,16}$/.test(format) ||
    typeof hash !== "string" ||
    !/^[0-9a-f]{64}$/.test(hash)
  ) {
    res.writeHead(400).end();
    return;
  }
  busy = true;
  const signal = AbortSignal.timeout(170000);
  let directory;
  let verdict = "scanner_unavailable";
  res.statusCode = 503;
  try {
    directory = await mkdtemp(join(tmpdir(), "verify-"));
    const path = join(directory, "payload");
    let received = 0;
    const digest = createHash("sha256");
    const count = new Transform({
      transform(data, _encoding, done) {
        received += data.length;
        digest.update(data);
        done(received > size ? new Error("size_limit") : null, data);
      },
    });
    await pipeline(
      req,
      count,
      createWriteStream(path, { flags: "wx", mode: 0o600 }),
      { signal },
    );
    if (received !== size || digest.digest("hex") !== hash) {
      res.statusCode = 422;
      verdict = "checksum_mismatch";
      return;
    }
    if (format === "lumapack") {
      verdict = "format_validator_unavailable";
      return;
    }
    const inspected = await run(
      process.execPath,
      ["--max-old-space-size=128", inspector, path, format],
      signal,
    );
    if (inspected === 4) {
      res.statusCode = 422;
      verdict = "invalid_format_or_archive";
      return;
    }
    if (inspected !== 0) throw new Error("inspector_unavailable");
    const scanned = await run(
      "clamscan",
      [
        "--database=/var/lib/clamav",
        "--fail-if-cvd-older-than=7",
        "--alert-exceeds-max=yes",
        "--alert-encrypted=yes",
        "--max-scansize=400M",
        "--max-filesize=256M",
        "--max-files=2500",
        "--max-recursion=8",
        "--max-scantime=110000",
        "--no-summary",
        "--stdout",
        path,
      ],
      signal,
    );
    if (scanned === 1) {
      res.statusCode = 422;
      verdict = "scanner_rejected";
      return;
    }
    if (scanned !== 0) throw new Error("scanner_unavailable");
    res.statusCode = 200;
    verdict = "verified";
  } catch {
    res.statusCode = 503;
    verdict = "scanner_unavailable";
  } finally {
    try {
      if (directory) await rm(directory, { recursive: true, force: true });
    } catch {
      res.statusCode = 503;
      verdict = "scanner_unavailable";
      console.error("Scanner temporary storage cleanup failed.");
    }
    busy = false;
    res.end(verdict);
  }
});
server.requestTimeout = 180000;
server.headersTimeout = 10000;
server.listen(
  Number(process.env.SCANNER_PORT ?? 8091),
  process.env.SCANNER_HOST ?? "0.0.0.0",
  () => {
    process.send?.({ port: server.address().port });
  },
);
