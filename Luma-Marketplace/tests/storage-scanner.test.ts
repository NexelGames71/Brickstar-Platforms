import { beforeAll, afterAll, expect, it } from "vitest";
import { fork, type ChildProcess } from "node:child_process";
import { randomBytes, createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { once } from "node:events";

const token = randomBytes(32).toString("hex");
const file = Buffer.from("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3");
let child: ChildProcess;
let url: string;
beforeAll(async () => {
  child = fork(
    fileURLToPath(
      new URL("../apps/worker/src/scanner/server.mjs", import.meta.url),
    ),
    [],
    {
      env: {
        ...process.env,
        PATH: "",
        ASSET_SCANNER_TOKEN: token,
        SCANNER_HOST: "127.0.0.1",
        SCANNER_PORT: "0",
      },
      execArgv: [],
      silent: true,
    },
  );
  const [message] = await once(child, "message");
  url = "http://127.0.0.1:" + message.port + "/verify";
});
afterAll(async () => {
  if (child?.exitCode === null) {
    const stopped = once(child, "exit");
    child.kill();
    await stopped;
  }
});
function send(hash: string, credential = token, format = "obj") {
  return fetch(url, {
    method: "POST",
    headers: {
      authorization: "Bearer " + credential,
      "x-asset-sha256": hash,
      "x-asset-format": format,
    },
    body: file,
  });
}
it("rejects anonymous scanner requests", async () => {
  expect((await send("a".repeat(64), "incorrect")).status).toBe(403);
});
it("compares the digest of the received bytes to the reservation", async () => {
  const reply = await send("a".repeat(64));
  expect(reply.status).toBe(422);
  expect(await reply.text()).toBe("checksum_mismatch");
});
it("fails closed when a scan dependency is unavailable", async () => {
  const reply = await send(createHash("sha256").update(file).digest("hex"));
  expect(reply.status).toBe(503);
  expect(await reply.text()).toBe("scanner_unavailable");
});
