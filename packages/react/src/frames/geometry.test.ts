import { describe, expect, it } from "vitest";
import { band, inset, pathData, polygonCss, unitFor } from "./geometry.js";
import { frameShape, screenShapes, type FrameVariant } from "./shapes.js";

const numbers = (path: string) => (path.match(/-?[\d.]+/g) ?? []).map(Number);
const variants: FrameVariant[] = ["standard", "notch", "console", "rail", "line"];

function edges(path: string) {
  const values = numbers(path);
  const count = values.length / 2;
  const at = (index: number) => values[index % values.length] ?? NaN;
  return Array.from({ length: count }, (_, i) => ({
    dx: at(2 * i + 2) - at(2 * i),
    dy: at(2 * i + 3) - at(2 * i + 1),
  }));
}

/** Signed, so an outline that folds over itself loses area. */
function area(path: string) {
  const values = numbers(path);
  const at = (index: number) => values[index % values.length] ?? NaN;
  let sum = 0;
  for (let i = 0; i < values.length; i += 2) sum += at(i) * at(i + 3) - at(i + 2) * at(i + 1);
  return sum / 2;
}

describe("frame shapes", () => {
  const shapes = [
    ...variants.map((variant) => frameShape(variant)),
    ...Object.values(screenShapes),
  ];

  it.each([
    [320, 200],
    [900, 90],
    [60, 400],
    [48, 48],
  ])("keep every edge straight or at 45 degrees at %i x %i", (width, height) => {
    for (const { outline, room } of shapes) {
      const unit = unitFor(width, height, room);
      for (const distance of [-4, 0]) {
        for (const { dx, dy } of edges(pathData(inset(outline, distance), width, height, unit))) {
          const straight = Math.abs(dx) < 0.01 || Math.abs(dy) < 0.01;
          expect(straight || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.01).toBe(true);
        }
      }
    }
  });

  it.each([
    [320, 200],
    [60, 60],
  ])("stay inside the box and do not collapse at %i x %i", (width, height) => {
    for (const { outline, accents, room } of shapes) {
      const unit = unitFor(width, height, room);
      const path = pathData(outline, width, height, unit);
      for (const d of [path, ...accents.map((a) => pathData(band(a), width, height, unit))]) {
        numbers(d).forEach((value, index) => {
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(index % 2 ? height : width);
        });
      }
      expect(area(path)).toBeGreaterThan(width * height * 0.25);
    }
  });

  it("move a chamfer by the same distance as the straight edges", () => {
    const { outline } = frameShape("line", 20);
    const [, , topRight, right] = inset(outline, 10);
    const [, , outerTopRight, outerRight] = outline;
    // Distance of the diagonal x - y = c from the corner, before and after.
    const c = (point = outline[0]) =>
      point ? point[0].px - point[1].px + point[0].units - point[1].units : 0;
    expect(c(topRight)).toBeCloseTo(c(right), 5);
    expect((c(outerTopRight) - c(topRight)) / Math.SQRT2).toBeCloseTo(10, 5);
    expect(c(outerTopRight)).toBeCloseTo(c(outerRight), 5);
  });

  it("take cuts for all corners or for single ones, and ignore invalid values", () => {
    expect(frameShape("line", 0).outline).toHaveLength(4);
    expect(frameShape("line", { tr: 12 }).outline).toHaveLength(7);
    expect(polygonCss(frameShape("line", { tl: NaN, br: -5 }).outline)).not.toMatch(/NaN|Infinity/);
  });
});
