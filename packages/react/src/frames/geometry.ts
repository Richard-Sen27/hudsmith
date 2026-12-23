/**
 * Outlines that do not depend on the size of their box. A coordinate is a fraction of the box plus an
 * offset, and all edges are horizontal, vertical or diagonal by offset only. So the direction of each
 * edge, and with it every parallel line, is known without measuring. The same outline becomes a CSS
 * clip-path that is right in the first server-rendered paint, or SVG path data once measured.
 */
export interface Coordinate {
  /** Fraction of the width or height. */
  at: number;
  /** Offset in units: 1px, or less in boxes smaller than the shape's `room`. */
  units: number;
  /** Offset in pixels, for distances that never shrink. */
  px: number;
}

export type Point = readonly [x: Coordinate, y: Coordinate];

export interface Accent {
  points: Point[];
  /** Thickness in pixels, outwards from the outline, or inwards if negative. */
  depth: number;
}

export interface Shape {
  /** Closed, clockwise. */
  outline: Point[];
  /** The bright strokes, if they are not simply the whole outline. */
  lines?: Point[][];
  accents: Accent[];
  /** Distance of a second, thin outline; negative is outside. */
  hairline?: number;
  /** Shorter side in pixels below which the units shrink. */
  room: number;
}

type Vector = readonly [x: number, y: number];

function direction(from: Coordinate, to: Coordinate): number {
  if (from.at !== to.at) return Math.sign(to.at - from.at) * 1e6;
  return to.units - from.units;
}

function heading(from: Point, to: Point): Vector {
  const x = direction(from[0], to[0]);
  const y = direction(from[1], to[1]);
  const length = Math.hypot(x, y) || 1;
  return [x / length, y / length];
}

function move([x, y]: Point, [dx, dy]: Vector, distance: number): Point {
  return [
    { ...x, px: x.px + dx * distance },
    { ...y, px: y.px + dy * distance },
  ];
}

/** A line parallel to `points`, `distance` pixels to the inside of a clockwise outline. */
export function inset(points: Point[], distance: number, closed = true): Point[] {
  return points.map((point, index) => {
    const before = points[index - 1] ?? (closed ? points.at(-1) : undefined);
    const after = points[index + 1] ?? (closed ? points[0] : undefined);
    const into = before && heading(before, point);
    const out = after && heading(point, after);
    const [ax, ay] = into ?? out ?? [0, 0];
    const [bx, by] = out ?? into ?? [0, 0];
    const miter = 1 + ax * bx + ay * by;
    return move(point, [-(ay + by) / miter, (ax + bx) / miter], distance);
  });
}

/** A solid piece along an open line, with slanted ends. */
export function band({ points, depth }: Accent): Point[] {
  const edge = inset(points, -depth, false);
  const [first, second] = edge;
  const last = edge.at(-1);
  const beforeLast = edge.at(-2);
  if (!first || !second || !last || !beforeLast) return [];
  const slant = Math.abs(depth);
  edge[0] = move(first, heading(first, second), slant);
  edge[edge.length - 1] = move(last, heading(beforeLast, last), -slant);
  return [...points, ...edge.reverse()];
}

/** Pixels per unit. The CSS version of the same rule is in `unitCss`. */
export function unitFor(width: number, height: number, room: number): number {
  return Math.min(1, Math.min(width, height) / room);
}

export function unitCss(room: number): string {
  return `min(1px, ${round(100 / room)}cqmin)`;
}

export function pathData(
  points: Point[],
  width: number,
  height: number,
  unit: number,
  closed = true,
): string {
  const place = ({ at, units, px }: Coordinate, size: number) =>
    round(size * at + units * unit + px);
  const line = points.map(([x, y]) => `${place(x, width)} ${place(y, height)}`).join("L");
  return `M${line}${closed ? "Z" : ""}`;
}

function css({ at, units, px }: Coordinate): string {
  return `calc(${round(at * 100)}% + ${round(units)} * var(--hud-unit) + ${round(px)}px)`;
}

export function polygonCss(points: Point[]): string {
  return `polygon(${points.map(([x, y]) => `${css(x)} ${css(y)}`).join(",")})`;
}

/** The outline as a thin ring, for painting it as a clipped background. */
export function ringCss(points: Point[], width: number): string {
  const loop = (ring: Point[]) => [...ring, ...ring.slice(0, 1)];
  const ring = [...loop(inset(points, -width / 2)), ...loop(inset(points, width / 2))];
  return polygonCss(ring).replace("(", "(evenodd,");
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000 + 0;
}
