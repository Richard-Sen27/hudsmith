import { describe, expect, it } from "vitest";
import { arcPath } from "./arc.js";

describe("arcPath", () => {
  it("starts at the top and runs clockwise", () => {
    expect(arcPath(50, 50, 40, 0, 90)).toBe("M50 10A40 40 0 0 1 90 50");
  });

  it("splits long arcs into short steps", () => {
    expect(arcPath(50, 50, 40, 0, 180)).toBe("M50 10A40 40 0 0 1 90 50A40 40 0 0 1 50 90");
  });

  it("closes a full circle", () => {
    const circle = "M50 10A40 40 0 0 1 84.641 70A40 40 0 0 1 15.359 70A40 40 0 0 1 50 10Z";
    expect(arcPath(50, 50, 40, 0, 360)).toBe(circle);
    expect(arcPath(50, 50, 40, 0, 900)).toBe(circle);
  });

  it("starts a full circle at its start angle", () => {
    expect(arcPath(50, 50, 40, 90, 450)).toMatch(/^M90 50A.* 90 50Z$/);
  });

  it("keeps an almost full circle visible and open", () => {
    const path = arcPath(50, 50, 40, 0, 359.9999);
    expect(path.match(/A/g)).toHaveLength(3);
    expect(path).not.toContain("Z");
  });

  it("wraps past the top when the end is below the start", () => {
    const upperHalf = "M10 50A40 40 0 0 1 50 10A40 40 0 0 1 90 50";
    expect(arcPath(50, 50, 40, 270, 90)).toBe(upperHalf);
    expect(arcPath(50, 50, 40, -90, 90)).toBe(upperHalf);
    expect(arcPath(50, 50, 40, 270, -270)).toBe(upperHalf);
  });

  it.each([
    [40, 45, 45],
    [40, 360, 0],
    [0, 0, 90],
    [-1, 0, 90],
    [40, NaN, 90],
    [40, 0, Infinity],
  ])("returns an empty path for radius %d from %d to %d", (r, from, to) => {
    expect(arcPath(50, 50, r, from, to)).toBe("");
  });
});
