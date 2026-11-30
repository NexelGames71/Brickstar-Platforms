# Interactive asset previews

The product viewer accepts origin-relative paths under `/previews/` ending in `.glb`. A screenshot is visible before the visitor chooses **Explore in 3D**. Only that action loads Three.js, OrbitControls and GLTFLoader. A WebGL failure, rejected derivative or timeout leaves the screenshot available.

The demonstration includes an original instrument titled **Orbital Relay**. Its [interactive derivative](../apps/web/public/previews/orbital-relay.glb) and [poster](../apps/web/public/previews/orbital-relay.webp) were created for the marketplace. The poster depicts the same model. It contains 13,536 triangles and one oscillator animation. The original material and mesh were created procedurally.

## Controls

Drag to orbit, scroll or pinch to zoom, and shift-drag or move two fingers to pan. Focus the canvas and press an arrow key to pan. Buttons also support rotation, zoom and resetting the fitted camera. The panel includes grid, background, wireframe and lighting controls, material inspection and a clip selector when a model has animation tracks. Fullscreen is available when supported by the browser.

## Publishing a derivative

Use a reviewed, display-only GLB with embedded resources and a separate screenshot. Place static, developer-reviewed derivatives in `apps/web/public/previews`. A production derivative service can map an opaque, versioned path such as `/previews/approved/<id>.glb` to a dedicated public derivative store. That mapping must return only a database-approved derivative, enforce the same byte limit and serve the bytes without redirecting. The original asset bucket remains private. Do not put originals, publisher-authored URLs or paid download URLs in the preview field. Anything displayed interactively is available to the visitor.

## Geometry-only OBJ conversion

The repository includes a bounded converter for OBJ meshes selected by a publisher and cleared for preview preparation. It reads vertex positions and polygon faces, recenters and normalizes scale, rounds positions, samples up to 12,000 triangles and recreates flat normals with one clay material. Source filenames, names, material libraries, routes, textures and extra attributes never appear in the output. Moderators should inspect the result because sampling dense meshes can leave gaps.

Build the image from the marketplace root using `docker build -f infrastructure/preview.Dockerfile -t luma-preview-obj .`. The following Linux worker-host example runs it with restricted mounts, no network, a read-only image, bounded memory, one CPU and a process limit. Set the two absolute paths to the approved source file and an empty staging directory writable by the worker UID. The timeout kills a conversion that exceeds 20 seconds.

```sh
docker run --rm --network none --read-only --cap-drop ALL \
  --security-opt no-new-privileges --pids-limit 32 --memory 192m --cpus 1 \
  --user "$(id -u):$(id -g)" \
  --mount "type=bind,src=$APPROVED_OBJ,dst=/input/source.obj,readonly" \
  --mount "type=bind,src=$PREVIEW_STAGING,dst=/output" \
  --entrypoint /bin/busybox luma-preview-obj timeout -s KILL 20 \
  node --max-old-space-size=80 /converter/prepare-obj.mjs
```

Input is limited to 2 MiB. The converter writes a bounded `preview.glb` and refuses to overwrite an existing result. A moderator verifies the geometry and visual quality before promoting this output to the approved public derivative path. The automatic connection to R2, the approval queue and native conversion tools is pending. Raw multi-file glTF needs repacking to the supported self-contained GLB profile.

## Supported derivative profile

GLB 2.0 with one scene, tree-shaped nodes, triangle meshes, basic metallic/roughness materials, embedded basic PNG textures, and linear or step node transforms. The gate rejects extensions, sparse accessors, compressed meshes, skins, morphs, external URIs, APNG and unsupported material parameters before parsing with Three.js. Re-export more complex models to this display profile.

| Limit                     | Maximum                                                                      |
| ------------------------- | ---------------------------------------------------------------------------- |
| File / JSON chunk         | 12 MiB / 512 KiB                                                             |
| Scene tree                | 256 nodes, depth 32                                                          |
| Geometry across instances | 250,000 vertices, 350,000 triangles, 256 draw primitives                     |
| Accessor bytes            | 32 MiB                                                                       |
| Textures                  | 2,048 pixels per side, 4,194,304 aggregate pixels across referenced textures |
| Animation                 | Eight clips, 100,000 channel keyframes                                       |

The size limit also applies to streaming responses whose length is absent or incorrect. Camera clipping scales with the model. The renderer redraws on interaction and runs continuously only during animation. Navigation and failures release the render context, GPU resources and image bitmaps.

## References

The implementation follows the [Khronos glTF specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [Three.js GLTFLoader API](https://threejs.org/docs/pages/GLTFLoader.html) and [OrbitControls API](https://threejs.org/docs/pages/OrbitControls.html).
