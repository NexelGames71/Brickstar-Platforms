"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PreviewScene } from "./preview/scene";
import styles from "./preview/preview.module.css";

type Props = { src: string; poster?: string | null };
type Status = "idle" | "loading" | "ready" | "failed";

export default function ModelPreview({ src, poster }: Props) {
  return <Viewer key={src} src={src} poster={poster} />;
}

function Viewer({ src, poster }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [scene, setScene] = useState<PreviewScene | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState<number | null>(null);
  const [fullscreenError, setFullscreenError] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const safePoster =
    poster &&
    /^\/(?:previews|art)\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g)$/i.test(
      poster,
    );

  useEffect(() => {
    if (!attempt || !stage.current) return;
    const host = stage.current;
    const controller = new AbortController();
    let active = true;
    function fail() {
      if (active) setStatus("failed");
      controller.abort();
    }
    const timeout = window.setTimeout(fail, 45_000);
    import("./preview/scene")
      .then(async ({ openScene }) => {
        if (controller.signal.aborted) return;
        const opened = await openScene(
          host,
          src,
          controller.signal,
          setProgress,
          fail,
        );
        if (!active || controller.signal.aborted) {
          opened.dispose();
          return;
        }
        setScene(opened);
        setStatus("ready");
      })
      .catch(fail)
      .finally(() => window.clearTimeout(timeout));
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt, src]);

  function start() {
    setStatus("loading");
    setProgress(null);
    setAttempt((a) => a + 1);
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement === panel.current)
        await document.exitFullscreen();
      else await panel.current!.requestFullscreen();
    } catch {
      setFullscreenError(true);
    }
  }
  const ready = status === "ready" && scene;
  return (
    <section
      className={styles.panel}
      ref={panel}
      aria-label="Interactive 3D preview"
    >
      <div className={styles.viewport}>
        {status !== "ready" && safePoster && !posterFailed && (
          <Image
            src={poster!}
            alt="Asset preview screenshot"
            fill
            sizes="(max-width: 900px) 100vw, 800px"
            onError={() => setPosterFailed(true)}
            style={{ objectFit: "cover" }}
          />
        )}
        <div ref={stage} className={styles.stage} />
        {status !== "ready" && (
          <div className={styles.overlay}>
            {status === "failed" && (
              <p role="status">
                Interactive preview unavailable. You can still browse the
                listing screenshots.
              </p>
            )}
            {status === "loading" ? (
              <p role="status">
                Loading 3D preview{progress !== null ? ` · ${progress}%` : "…"}
              </p>
            ) : (
              <button type="button" onClick={start}>
                {status === "failed" ? "Retry 3D preview" : "Explore in 3D"}
              </button>
            )}
          </div>
        )}
      </div>
      {ready && (
        <div className={styles.tools}>
          <div className={styles.row} aria-label="Camera controls">
            <button type="button" onClick={() => ready.fit()}>
              Reset view
            </button>
            <button type="button" onClick={() => ready.orbit(-Math.PI / 8)}>
              Orbit left
            </button>
            <button type="button" onClick={() => ready.orbit(Math.PI / 8)}>
              Orbit right
            </button>
            <button type="button" onClick={() => ready.zoom(0.8)}>
              Zoom in
            </button>
            <button type="button" onClick={() => ready.zoom(1.25)}>
              Zoom out
            </button>
            {typeof document !== "undefined" && document.fullscreenEnabled && (
              <button type="button" onClick={fullscreen}>
                Fullscreen
              </button>
            )}
          </div>
          <div className={styles.row}>
            <label>
              <input
                type="checkbox"
                onChange={(e) => ready.grid(e.target.checked)}
              />{" "}
              Grid
            </label>
            <label>
              <input
                type="checkbox"
                onChange={(e) => ready.wireframe(e.target.checked)}
              />{" "}
              Wireframe
            </label>
            <label>
              <input
                type="checkbox"
                onChange={(e) => ready.background(e.target.checked)}
              />{" "}
              Light background
            </label>
            <label>
              <input
                type="checkbox"
                onChange={(e) => ready.light(e.target.checked)}
              />{" "}
              Warm lighting
            </label>
          </div>
          {ready.animations.length > 0 && (
            <label>
              Animation{" "}
              <select
                defaultValue=""
                onChange={(e) =>
                  ready.animate(
                    e.target.value === "" ? null : Number(e.target.value),
                  )
                }
              >
                <option value="">Stopped</option>
                {ready.animations.map((label, i) => (
                  <option key={i} value={i}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <details>
            <summary>Inspect model</summary>
            <p>
              {ready.stats.vertices.toLocaleString()} vertices ·{" "}
              {ready.stats.triangles.toLocaleString()} triangles
            </p>
            <ul>
              {ready.materials.map((m, i) => (
                <li key={i}>
                  <span
                    className={styles.swatch}
                    style={{ background: m.color }}
                  />{" "}
                  {m.name} · roughness {m.roughness.toFixed(2)} · metallic{" "}
                  {m.metallic.toFixed(2)}
                </li>
              ))}
            </ul>
          </details>
          {fullscreenError && (
            <p role="status">Your browser could not enter fullscreen.</p>
          )}
        </div>
      )}
    </section>
  );
}
