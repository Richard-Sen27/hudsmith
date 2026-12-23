import { expect, it } from "vitest";
import { clamp, polar } from "./math.js";

it("clamps to both ends", () => {
  expect([-1, 0.5, 2].map((value) => clamp(value, 0, 1))).toEqual([0, 0.5, 1]);
});

it.each([
  [0, { x: 10, y: 5 }],
  [90, { x: 15, y: 10 }],
  [180, { x: 10, y: 15 }],
  [-90, { x: 5, y: 10 }],
])("places %d degrees clockwise from the top", (degrees, point) => {
  expect(polar(10, 10, 5, degrees)).toEqual(point);
});
