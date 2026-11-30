"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";
import {
  formats,
  formatFromName,
  MAX_FILE_BYTES,
  PART_BYTES,
} from "@luma/core/storage-contract";

class UploadRequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
async function api<T>(
  path: string,
  body: object,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch("/api/v1/uploads" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const envelope = await response.json();
  if (!response.ok)
    throw new UploadRequestError(
      response.status,
      envelope.error?.message || "The upload request failed.",
    );
  return envelope.data as T;
}
async function digest(file: File, signal: AbortSignal) {
  const hash = sha256.create();
  for (let offset = 0; offset < file.size; offset += PART_BYTES) {
    signal.throwIfAborted();
    hash.update(
      new Uint8Array(
        await file.slice(offset, offset + PART_BYTES).arrayBuffer(),
      ),
    );
  }
  return bytesToHex(hash.digest());
}

type ActiveUpload = { controller: AbortController; key?: string; id?: string };
export default function UploadManager({
  productId,
  releaseId,
  releaseVersion,
}: {
  productId: string;
  releaseId?: string;
  releaseVersion?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [percent, setPercent] = useState(0);
  const active = useRef<ActiveUpload | null>(null);
  async function upload(form: HTMLFormElement) {
    if (active.current) return;
    const work: ActiveUpload = { controller: new AbortController() };
    active.current = work;
    setBusy(true);
    setPercent(0);
    const signal = work.controller.signal;
    try {
      const data = new FormData(form);
      const files = data
        .getAll("files")
        .filter((file): file is File => file instanceof File && file.size > 0);
      if (!files.length) throw new Error("Select one or more nonempty files.");
      if (
        files.some(
          (file) => file.size > MAX_FILE_BYTES || !formatFromName(file.name),
        )
      )
        throw new Error(
          "Choose supported files of up to 128 MiB each. Use a simple filename.",
        );
      const version = String(data.get("version")).trim();
      const software = String(data.get("software"))
        .split(",")
        .map((value) => {
          const [name, release = ""] = value.trim().split("@");
          return { name: name.trim(), version: release.trim() };
        });
      const dependencies = String(data.get("dependencies"))
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      let done = 0;
      const total = files.reduce((sum, file) => sum + file.size, 0);
      for (const file of files) {
        setStatus("Checking " + file.name);
        const hash = await digest(file, signal);
        const resumeKey = [
          "luma-upload",
          productId,
          releaseId ?? "",
          file.name,
          version,
          JSON.stringify(software),
          JSON.stringify(dependencies),
          hash,
        ].join("|");
        work.key = resumeKey;
        work.id = localStorage.getItem(resumeKey) ?? undefined;
        let state = "uploading";
        let parts: number[] = [];
        if (work.id) {
          try {
            const result = await api<{ state: string; parts: number[] }>(
              "/" + work.id,
              { action: "status" },
              signal,
            );
            state = result.state;
            parts = result.parts;
          } catch (e) {
            if (
              !(e instanceof UploadRequestError) ||
              ![404, 409, 410].includes(e.status)
            )
              throw e;
            localStorage.removeItem(resumeKey);
            work.id = undefined;
          }
        }
        if (!work.id) {
          const reserved = await api<{ id: string }>(
            "",
            {
              productId,
              releaseId,
              filename: file.name,
              size: file.size,
              sha256: hash,
              software,
              dependencies,
              version,
            },
            signal,
          );
          work.id = reserved.id;
          localStorage.setItem(resumeKey, reserved.id);
        }
        const id = work.id;
        if (state === "uploading") {
          const complete = new Set(parts);
          for (let offset = 0; offset < file.size; offset += PART_BYTES) {
            const index = 1 + Math.floor(offset / PART_BYTES);
            const part = file.slice(offset, offset + PART_BYTES);
            setStatus(
              "Uploading " +
                file.name +
                " · part " +
                index +
                " of " +
                Math.ceil(file.size / PART_BYTES),
            );
            if (!complete.has(index)) {
              const { url } = await api<{ url: string }>(
                "/" + id,
                { action: "part", number: index },
                signal,
              );
              const response = await fetch(url, {
                method: "PUT",
                body: part,
                signal,
                credentials: "omit",
                referrerPolicy: "no-referrer",
              });
              if (!response.ok)
                throw new Error(
                  "Storage could not save this part. Retry to resume.",
                );
            }
            setPercent(Math.round((100 * (done + offset + part.size)) / total));
          }
        }
        if (state !== "completed")
          await api("/" + id, { action: "finish" }, signal);
        done += file.size;
        localStorage.removeItem(resumeKey);
        work.id = undefined;
        work.key = undefined;
      }
      setStatus("Files received. Verification is queued.");
      setPercent(100);
      form.reset();
      router.refresh();
    } catch (e) {
      if (!signal.aborted)
        setStatus(
          e instanceof Error
            ? e.message
            : "Upload interrupted. Retry to resume.",
        );
    } finally {
      if (!signal.aborted) {
        active.current = null;
        setBusy(false);
      }
    }
  }
  async function cancel() {
    const work = active.current;
    if (!work) return;
    work.controller.abort();
    try {
      if (work.id) await api("/" + work.id, { action: "cancel" });
      if (work.key) localStorage.removeItem(work.key);
      setStatus("Current upload cancelled.");
    } catch {
      setStatus(
        "Cancellation could not be confirmed. Reselect the files to recover the session.",
      );
    } finally {
      active.current = null;
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void upload(e.currentTarget);
      }}
    >
      <fieldset disabled={busy}>
        <legend>Upload format variants</legend>
        <label>
          Asset files
          <input
            type="file"
            name="files"
            multiple
            required
            accept={formats.map((f) => "." + f).join(",")}
          />
        </label>
        <small>
          Up to 128 MiB per file. Reselect the same files and metadata to resume
          an interrupted upload.
        </small>
        <label>
          Asset version
          <input
            name="version"
            defaultValue={releaseVersion ?? "1.0"}
            readOnly={!!releaseId}
            required
            maxLength={64}
          />
        </label>
        <label>
          Compatible software
          <input
            name="software"
            placeholder="Blender@4.5, Godot@4"
            required
            maxLength={400}
          />
        </label>
        <label>
          Dependencies
          <input
            name="dependencies"
            placeholder="Optional, separated by commas"
            maxLength={500}
          />
        </label>
        <button type="submit">Upload files</button>
      </fieldset>
      {busy && (
        <>
          <progress aria-label="Upload progress" value={percent} max={100} />
          <button type="button" onClick={() => void cancel()}>
            Cancel current upload
          </button>
        </>
      )}
      <p role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
