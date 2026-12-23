import { describe, expect, it } from "vitest";
import { chamferPath } from "./chamfer.js";

describe("chamferPath", () => {
  it("draws a plain rectangle without cuts", () => {
    expect(chamferPath(100, 50, 0)).toBe("M0 0L100 0L100 50L0 50Z");
    expect(chamferPath(100, 50, {})).toBe("M0 0L100 0L100 50L0 50Z");
  });

  it("applies a single number to every corner", () => {
    expect(chamferPath(100, 50, 10)).toBe("M10 0L90 0L100 10L100 40L90 50L10 50L0 40L0 10Z");
  });

  it("cuts each corner by its own size", () => {
    expect(chamferPath(100, 50, { tl: 5, tr: 10, br: 15, bl: 20 })).toBe(
      "M5 0L90 0L100 10L100 35L85 50L20 50L0 30L0 5Z",
    );
  });

  it("leaves omitted corners square", () => {
    expect(chamferPath(100, 50, { br: 10 })).toBe("M0 0L100 0L100 40L90 50L0 50Z");
  });

  it("limits a single cut to the shorter side", () => {
    expect(chamferPath(100, 50, { tl: Infinity })).toBe("M50 0L100 0L100 50L0 50Z");
  });

  it("shrinks all cuts by the same factor when two do not fit on an edge", () => {
    // 40 + 40 on the 40 high left edge, so everything halves.
    expect(chamferPath(100, 40, { tl: 40, bl: 40, tr: 10 })).toBe(
      "M20 0L95 0L100 5L100 40L20 40L0 20Z",
    );
  });

  it("collapses to a diamond when every cut is too large", () => {
    expect(chamferPath(80, 80, 999)).toBe("M40 0L80 40L40 80L0 40Z");
  });

  it("treats negative and NaN cuts as square", () => {
    expect(chamferPath(10, 10, { tl: -5, tr: NaN })).toBe("M0 0L10 0L10 10L0 10Z");
  });

  it("insets square corners evenly", () => {
    expect(chamferPath(100, 50, 0, 2)).toBe("M2 2L98 2L98 48L2 48Z");
  });

  it("moves diagonals inwards by the same distance as the sides", () => {
    const [start] = parse(chamferPath(100, 100, 20, 5));
    // Distance from the outer diagonal, the line x + y = 20.
    expect(((start?.[0] ?? NaN) + (start?.[1] ?? NaN) - 20) / Math.SQRT2).toBeCloseTo(5, 2);
  });

  it("never lets cuts overlap or leave the bounds", () => {
    const sizes = [0.1, 1 / 3, 7.7, 33.3, 100];
    const cuts = [0, 0.1, 1 / 3, 3.3, 24.7, 500];
    for (const width of sizes)
      for (const height of sizes)
        for (const tl of cuts)
          for (const tr of cuts)
            for (const br of cuts)
              for (const bl of cuts)
                for (const inset of [0, 2]) {
                  const path = chamferPath(width, height, { tl, tr, br, bl }, inset);
                  if (path && !isClockwiseWithin(path, width, height, inset)) {
                    expect.fail(
                      `invalid outline for ${width} x ${height}, inset ${inset}: ${path}`,
                    );
                  }
                }
  });

  it.each([
    [0, 10, 0],
    [10, 0, 0],
    [-1, 10, 0],
    [NaN, 10, 0],
    [10, Infinity, 0],
    [10, 100, 5],
    [10, 10, 50],
    [10, 10, NaN],
  ])("returns an empty path for %d x %d with inset %d", (width, height, inset) => {
    expect(chamferPath(width, height, 2, inset)).toBe("");
  });
});

function parse(path: string): [number, number][] {
  return path
    .slice(1, -1)
    .split("L")
    .map((point) => point.split(" ").map(Number) as [number, number]);
}

/** Overlapping cuts would leave the bounds or make the outline turn back on itself. */
function isClockwiseWithin(path: string, width: number, height: number, inset: number) {
  const points = parse(path);
  const rounding = 0.002;
  return points.every(([x, y], index) => {
    const [nextX, nextY] = points[(index + 1) % points.length] ?? [NaN, NaN];
    const [afterX, afterY] = points[(index + 2) % points.length] ?? [NaN, NaN];
    const turn = (nextX - x) * (afterY - nextY) - (nextY - y) * (afterX - nextX);
    return (
      Math.min(x, y) >= inset - rounding &&
      x <= width - inset + rounding &&
      y <= height - inset + rounding &&
      turn >= -rounding * (width + height)
    );
  });
}
