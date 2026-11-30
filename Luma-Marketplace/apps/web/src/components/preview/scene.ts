import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { isPreviewPath, MAX_PREVIEW_BYTES, validatePreview } from "./validate";

async function loadBytes(
  src: string,
  signal: AbortSignal,
  progress: (value: number | null) => void,
) {
  if (!isPreviewPath(src)) throw new Error("Invalid preview path.");
  const response = await fetch(src, {
    signal,
    credentials: "omit",
    redirect: "error",
    mode: "same-origin",
  });
  if (!response.ok || !response.body)
    throw new Error("The preview could not be retrieved.");
  const total = Number(response.headers.get("content-length"));
  if (total > MAX_PREVIEW_BYTES)
    throw new Error("Preview exceeds the transfer limit.");
  const reader = response.body.getReader();
  const expected =
    Number.isSafeInteger(total) && total > 0 ? total : MAX_PREVIEW_BYTES;
  let bytes = new Uint8Array(expected);
  let size = 0;
  let lastPercent: number | null = null;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const nextSize = size + value.byteLength;
      if (nextSize > MAX_PREVIEW_BYTES) {
        await reader.cancel();
        throw new Error("Preview exceeds the transfer limit.");
      }
      if (nextSize > bytes.length) {
        const expanded = new Uint8Array(MAX_PREVIEW_BYTES);
        expanded.set(bytes);
        bytes = expanded;
      }
      bytes.set(value, size);
      size = nextSize;
      const percent =
        total > 0 ? Math.min(99, Math.round((size * 100) / total)) : null;
      if (percent !== lastPercent) progress(percent);
      lastPercent = percent;
    }
  } finally {
    reader.releaseLock();
  }
  return bytes.length === size ? bytes.buffer : bytes.slice(0, size).buffer;
}

function disposeMeshes(root: THREE.Object3D) {
  const materials = new Set<THREE.Material>(),
    textures = new Set<THREE.Texture>(),
    geometry = new Set<THREE.BufferGeometry>();
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh || node instanceof THREE.LineSegments))
      return;
    geometry.add(node.geometry);
    for (const material of Array.isArray(node.material)
      ? node.material
      : [node.material])
      materials.add(material);
  });
  for (const material of materials) {
    for (const property of Object.values(material))
      if (property instanceof THREE.Texture) textures.add(property);
    material.dispose();
  }
  for (const texture of textures) {
    texture.dispose();
    if (
      typeof ImageBitmap !== "undefined" &&
      texture.source.data instanceof ImageBitmap
    )
      texture.source.data.close();
  }
  for (const item of geometry) item.dispose();
}

export async function openScene(
  container: HTMLElement,
  src: string,
  signal: AbortSignal,
  report: (p: number | null) => void,
  onLost: () => void,
) {
  const bytes = await loadBytes(src, signal, report);
  const stats = validatePreview(bytes);
  signal.throwIfAborted();
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) => {
    // Embedded PNGs use temporary Blob URLs created internally by GLTFLoader.
    if (!url.startsWith("blob:"))
      throw new Error("External preview resources are disabled.");
    return url;
  });
  const gltf = await new GLTFLoader(manager).parseAsync(bytes, "");
  const world = new THREE.Scene();
  world.add(gltf.scene);
  let renderer: THREE.WebGLRenderer | undefined;
  let controls: OrbitControls | undefined;
  let resize: ResizeObserver | undefined;
  let mixer: THREE.AnimationMixer | undefined;
  let frame = 0;
  let closed = false;
  function dispose() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    resize?.disconnect();
    controls?.dispose();
    mixer?.stopAllAction();
    mixer?.uncacheRoot(gltf.scene);
    disposeMeshes(world);
    renderer?.domElement.removeEventListener("webglcontextlost", onLost);
    renderer?.dispose();
    renderer?.forceContextLoss();
    renderer?.domElement.remove();
    signal.removeEventListener("abort", dispose);
  }
  try {
    signal.throwIfAborted();
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "low-power",
    });
    const canvas = renderer.domElement;
    canvas.setAttribute(
      "aria-label",
      "Interactive asset. Drag to orbit, scroll to zoom and shift-drag to pan.",
    );
    canvas.tabIndex = 0;
    canvas.style.width = canvas.style.height = "100%";
    container.append(canvas);
    canvas.addEventListener("webglcontextlost", onLost);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    world.background = new THREE.Color("#262935");
    const ambient = new THREE.HemisphereLight(0xffffff, 0x726d8d, 2.3);
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(4, 7, 4);
    world.add(ambient, key);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 1000);
    controls = new OrbitControls(camera, canvas);
    controls.listenToKeyEvents(canvas);
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    if (!(
      sphere.radius > 0 &&
      Number.isFinite(sphere.radius) &&
      sphere.center.toArray().every(Number.isFinite)
    ))
      throw new Error("Preview bounds are invalid.");
    const grid = new THREE.GridHelper(
      sphere.radius * 4,
      16,
      0x6b7080,
      0x484c56,
    );
    grid.position.set(sphere.center.x, box.min.y, sphere.center.z);
    grid.visible = false;
    world.add(grid);
    const materials = new Set<THREE.MeshStandardMaterial>();
    gltf.scene.traverse((node) => {
      if (node instanceof THREE.Mesh)
        for (const m of Array.isArray(node.material)
          ? node.material
          : [node.material])
          if (m instanceof THREE.MeshStandardMaterial) materials.add(m);
    });
    function render() {
      if (!closed) renderer?.render(world, camera);
    }
    function fit() {
      const r = sphere.radius;
      const vertical = THREE.MathUtils.degToRad(camera.fov / 2);
      const horizontal = Math.atan(Math.tan(vertical) * camera.aspect);
      const distance = (1.12 * r) / Math.sin(Math.min(horizontal, vertical));
      camera.position
        .copy(sphere.center)
        .addScaledVector(new THREE.Vector3(1, 0.62, 1).normalize(), distance);
      controls!.target.copy(sphere.center);
      controls!.minDistance = r * 0.12;
      controls!.maxDistance = distance * 8;
      camera.near = r * 0.01;
      camera.far = distance * 12;
      camera.updateProjectionMatrix();
      controls!.update();
      render();
    }
    function measure() {
      const w = Math.max(1, container.clientWidth),
        h = Math.max(1, container.clientHeight);
      const scale = Math.min(1, 1440 / Math.max(w, h));
      renderer!.setSize(Math.round(w * scale), Math.round(h * scale), false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    }
    resize = new ResizeObserver(measure);
    resize.observe(container);
    measure();
    fit();
    controls.addEventListener("change", render);
    signal.addEventListener("abort", dispose, { once: true });
    mixer = new THREE.AnimationMixer(gltf.scene);
    const clips = gltf.animations;
    let playing = false;
    let previous = 0;
    function tick(now: number) {
      if (closed || !playing) return;
      mixer!.update(Math.min((now - previous) / 1000, 0.1));
      previous = now;
      render();
      frame = requestAnimationFrame(tick);
    }
    return {
      dispose,
      fit,
      stats,
      materials: Array.from(materials, (m) => ({
        name: m.name || "Untitled material",
        color: "#" + m.color.getHexString(),
        roughness: m.roughness,
        metallic: m.metalness,
      })),
      animations: clips.map((c, i) => c.name || `Motion ${i + 1}`),
      animate(index: number | null) {
        cancelAnimationFrame(frame);
        playing = index !== null && !!clips[index];
        mixer!.stopAllAction();
        if (playing && index !== null) {
          mixer!.clipAction(clips[index]!).reset().play();
          previous = performance.now();
          frame = requestAnimationFrame(tick);
        } else render();
      },
      grid(show: boolean) {
        grid.visible = show;
        render();
      },
      wireframe(show: boolean) {
        for (const m of materials) m.wireframe = show;
        render();
      },
      background(light: boolean) {
        world.background = new THREE.Color(light ? "#dfdedc" : "#262935");
        render();
      },
      light(warm: boolean) {
        key.color.set(warm ? "#ffc89c" : "#ffffff");
        key.position.x = warm ? -4 : 4;
        render();
      },
      orbit(delta: number) {
        camera.position
          .sub(controls!.target)
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), delta)
          .add(controls!.target);
        controls!.update();
      },
      zoom(factor: number) {
        const offset = camera.position.clone().sub(controls!.target);
        const distance = THREE.MathUtils.clamp(
          offset.length() * factor,
          controls!.minDistance,
          controls!.maxDistance,
        );
        camera.position.copy(controls!.target).add(offset.setLength(distance));
        controls!.update();
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

export type PreviewScene = Awaited<ReturnType<typeof openScene>>;
