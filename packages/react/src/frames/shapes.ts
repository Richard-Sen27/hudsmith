import type { ChamferCuts } from "@hudsmith/core";
import type { Point, Shape } from "./geometry.js";

export type FrameVariant = "standard" | "notch" | "console" | "rail" | "line";
export type HudScreenVariant = "cockpit" | "visor";

type Cuts = Required<ChamferCuts>;
type Plot = (x: number, dx: number, y: number, dy: number) => Point;

/** Points as fraction and offset per axis; both edges of the box move inwards by `padding`. */
function plot(padding: number): Plot {
  const pad = (at: number) => (at === 0 ? padding : at === 1 ? -padding : 0);
  return (x, dx, y, dy) => [
    { at: x, units: dx, px: pad(x) },
    { at: y, units: dy, px: pad(y) },
  ];
}

/** A chamfered rectangle, `margin` inside the plot, with detours on its edges. */
function chamfered(
  p: Plot,
  { tl, tr, br, bl }: Cuts,
  detours: { top?: Point[]; right?: Point[]; bottom?: Point[]; left?: Point[] } = {},
  margin = 0,
): Point[] {
  const m = margin;
  return [
    ...(tl > 0 ? [p(0, m, 0, m + tl)] : []),
    p(0, m + tl, 0, m),
    ...(detours.top ?? []),
    ...(tr > 0 ? [p(1, -m - tr, 0, m)] : []),
    p(1, -m, 0, m + tr),
    ...(detours.right ?? []),
    ...(br > 0 ? [p(1, -m, 1, -m - br)] : []),
    p(1, -m - br, 1, -m),
    ...(detours.bottom ?? []),
    ...(bl > 0 ? [p(0, m + bl, 1, -m)] : []),
    p(0, m, 1, -m - bl),
    ...(detours.left ?? []),
  ];
}

// The half pixel puts a 1px stroke exactly on device pixels.
const p = plot(6.5);
const DEPTH = 5;
const NOTCH = 26;
const STEP = 6;

const defaultCuts: Record<FrameVariant, Cuts> = {
  standard: { tl: 24, tr: 7, br: 24, bl: 7 },
  notch: { tl: 14, tr: 10, br: 10, bl: 14 },
  console: { tl: 12, tr: 12, br: 12, bl: 12 },
  rail: { tl: 8, tr: 8, br: 8, bl: 8 },
  line: { tl: 10, tr: 0, br: 10, bl: 0 },
};

function shape(variant: FrameVariant, cuts: Cuts): Pick<Shape, "outline"> & { lines: Point[][] } {
  const { tl, br, bl } = cuts;
  switch (variant) {
    case "standard":
      return {
        outline: chamfered(p, cuts),
        lines: [
          tl > 0 ? [p(0, 0, 0, tl), p(0, tl, 0, 0)] : [],
          [p(0.42, 0, 0, 0), p(0.8, 0, 0, 0)],
          br > 0 ? [p(1, 0, 1, -br), p(1, -br, 1, 0)] : [],
          [p(0.58, 0, 1, 0), p(0.2, 0, 1, 0)],
        ],
      };
    case "notch": {
      const outline = chamfered(p, { ...cuts, br: 0 });
      const corner = outline.findIndex(([x, y]) => x.at === 1 && y.at === 1);
      outline.splice(
        corner,
        1,
        ...(br > 0 ? [p(1, 0, 1, -NOTCH - br)] : []),
        p(1, -br, 1, -NOTCH),
        p(0.7, NOTCH, 1, -NOTCH),
        p(0.7, 0, 1, 0),
      );
      return {
        outline,
        lines: [
          [p(0.3, 0, 0, 0), p(0.66, 0, 0, 0)],
          [p(1, 0, 0.18, 0), p(1, 0, 0.5, 0)],
          [p(0.52, 0, 1, 0), p(0.28, 0, 1, 0)],
          [...(bl > 0 ? [p(0, bl, 1, 0)] : []), p(0, 0, 1, -bl), p(0, 0, 0.58, 0)],
        ],
      };
    }
    case "console": {
      const s = STEP;
      const top = [p(0.3, 0, 0, s), p(0.3, s, 0, 0), p(0.7, -s, 0, 0), p(0.7, 0, 0, s)];
      const right = [p(1, -s, 0.32, 0), p(1, 0, 0.32, s), p(1, 0, 0.68, -s), p(1, -s, 0.68, 0)];
      const bottom = [p(0.7, 0, 1, -s), p(0.7, -s, 1, 0), p(0.3, s, 1, 0), p(0.3, 0, 1, -s)];
      const left = [p(0, s, 0.68, 0), p(0, 0, 0.68, -s), p(0, 0, 0.32, s), p(0, s, 0.32, 0)];
      return {
        outline: chamfered(p, cuts, { top, right, bottom, left }, s),
        lines: [
          [p(0.3, -18, 0, s), ...top, p(0.7, 18, 0, s)],
          right.slice(1, 3),
          [p(0.7, 18, 1, -s), ...bottom, p(0.3, -18, 1, -s)],
          left.slice(1, 3),
        ],
      };
    }
    case "rail":
      return {
        outline: chamfered(p, cuts),
        lines: [
          [p(0.32, 0, 0, 0), p(0.68, 0, 0, 0)],
          [p(1, 0, 0.3, 0), p(1, 0, 0.78, 0)],
          [p(0.68, 0, 1, 0), p(0.32, 0, 1, 0)],
          [p(0, 0, 0.78, 0), p(0, 0, 0.3, 0)],
        ],
      };
    case "line":
      return { outline: chamfered(p, cuts), lines: [] };
  }
}

export function frameShape(variant: FrameVariant, cuts?: number | ChamferCuts): Shape {
  const all = typeof cuts === "number" ? { tl: cuts, tr: cuts, br: cuts, bl: cuts } : cuts;
  const merged = { ...defaultCuts[variant] };
  for (const corner of ["tl", "tr", "br", "bl"] as const) {
    const cut = all?.[corner];
    if (cut !== undefined) merged[corner] = Number.isFinite(cut) ? Math.max(0, cut) : 0;
  }
  const { outline, lines } = shape(variant, merged);
  return {
    outline,
    accents: lines
      .filter((points) => points.length > 1)
      .map((points) => ({ points, depth: DEPTH })),
    hairline: variant === "line" ? undefined : -4,
    // Two of the largest cuts and a notch always fit next to each other.
    room: Math.max(150, 2 * Math.max(...Object.values(merged)) + 2 * NOTCH),
  };
}

function cockpit(): Shape {
  const c = plot(10.5);
  const cut = 16;
  const dip = 8;
  const top = [c(0.33, 0, 0, 0), c(0.33, dip, 0, dip), c(0.67, -dip, 0, dip), c(0.67, 0, 0, 0)];
  const bottom = [
    c(0.67, 0, 1, 0),
    c(0.67, -dip, 1, -dip),
    c(0.33, dip, 1, -dip),
    c(0.33, 0, 1, 0),
  ];
  const right = [c(1, 0, 0.26, 0), c(1, -dip, 0.26, dip), c(1, -dip, 0.74, -dip), c(1, 0, 0.74, 0)];
  const left = [c(0, 0, 0.74, 0), c(0, dip, 0.74, -dip), c(0, dip, 0.26, dip), c(0, 0, 0.26, 0)];
  return {
    outline: chamfered(c, { tl: cut, tr: cut, br: cut, bl: cut }, { top, right, bottom, left }),
    accents: [
      { depth: -9, points: [c(0, 0, 0, cut), c(0, cut, 0, 0), c(0.33, 0, 0, 0)] },
      { depth: -6, points: [c(0.45, 0, 0, dip), c(0.55, 0, 0, dip)] },
      { depth: -9, points: [c(0.67, 0, 0, 0), c(1, -cut, 0, 0), c(1, 0, 0, cut)] },
      { depth: 5, points: [c(1, -dip, 0.36, 0), c(1, -dip, 0.64, 0)] },
      { depth: -9, points: [c(1, 0, 1, -cut), c(1, -cut, 1, 0), c(0.67, 0, 1, 0)] },
      { depth: -6, points: [c(0.55, 0, 1, -dip), c(0.45, 0, 1, -dip)] },
      { depth: -9, points: [c(0.33, 0, 1, 0), c(0, cut, 1, 0), c(0, 0, 1, -cut)] },
      { depth: 5, points: [c(0, dip, 0.64, 0), c(0, dip, 0.36, 0)] },
    ],
    room: 320,
  };
}

function visor(): Shape {
  const v = plot(12.5);
  const cut = 40;
  const dip = 34;
  const upper = [
    v(0, 0, 0.42, 0),
    v(0, 0, 0, cut),
    v(0, cut, 0, 0),
    v(0.33, 0, 0, 0),
    v(0.33, dip, 0, dip),
    v(0.67, -dip, 0, dip),
    v(0.67, 0, 0, 0),
    v(1, 0, 0, 0),
    v(1, 0, 0.46, 0),
  ];
  // The lower half is the upper one turned by 180 degrees.
  const lower = [
    v(1, 0, 0.58, 0),
    v(1, 0, 1, -cut),
    v(1, -cut, 1, 0),
    v(0.67, 0, 1, 0),
    v(0.67, -dip, 1, -dip),
    v(0.33, dip, 1, -dip),
    v(0.33, 0, 1, 0),
    v(0, 0, 1, 0),
    v(0, 0, 0.54, 0),
  ];
  return {
    outline: [...upper, ...lower],
    lines: [upper, lower],
    accents: [
      { depth: 7, points: [v(0, 0, 0.22, 0), v(0, 0, 0, cut), v(0, cut / 2, 0, cut / 2)] },
      { depth: 7, points: [v(0, cut + 6, 0, 0), v(0.24, 0, 0, 0)] },
      { depth: 7, points: [v(1, 0, 0.78, 0), v(1, 0, 1, -cut), v(1, -cut / 2, 1, -cut / 2)] },
      { depth: 7, points: [v(1, -cut - 6, 1, 0), v(0.76, 0, 1, 0)] },
    ],
    room: 320,
  };
}

export const screenShapes: Record<HudScreenVariant, Shape> = {
  cockpit: cockpit(),
  visor: visor(),
};
