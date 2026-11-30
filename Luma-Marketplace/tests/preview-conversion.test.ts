import { describe, expect, it } from "vitest";
import { convertObj } from "../scripts/preview/convert-obj.mjs";
import { validatePreview } from "../apps/web/src/components/preview/validate";

const triangle = "v 0 0 0\nv 5 0 0\nv 0 5 0\nf 1 2 3";
const convert = (s: string) => convertObj(Buffer.from(s));

describe("geometry-only OBJ derivative", () => {
  it("produces a self-contained viewer-compatible GLB", () => {
    const result = convert("mtllib unused.mtl\n" + triangle);
    expect(validatePreview(Uint8Array.from(result).buffer)).toEqual({
      vertices: 3,
      triangles: 1,
      draws: 1,
    });
    expect(result.includes("unused.mtl")).toBe(false);
  });
  it("supports relative face indices and discards unknown source metadata", () => {
    const source = triangle.split("\nf ")[0] + "\ng NeverEmbedThis\nf -3 -2 -1";
    expect(convert(source).includes("NeverEmbedThis")).toBe(false);
  });
  it.each([
    "",
    "v NaN 0 0",
    triangle + "\nf 1 2 9",
    triangle + "\ncall other.obj",
    "v 0 0 0\nf 1 1 1",
  ])("rejects incomplete or unsupported input", (source) => {
    expect(() => convert(source)).toThrow();
  });
});
