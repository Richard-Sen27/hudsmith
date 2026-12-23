import { clamp, polar } from "@hudsmith/core";

const point = (r: number, degrees: number) => {
  const { x, y } = polar(0, 0, r, degrees);
  return `${Number(x.toFixed(3))} ${Number(y.toFixed(3))}`;
};

/** Degrees from `from` clockwise to `to`; a `to` below `from` wraps past the top, as in arcPath. */
export function spanOf(from: number, to: number): number {
  const span = to - from;
  return span >= 0 ? Math.min(span, 360) : ((span % 360) + 360) % 360;
}

/** Arc commands continuing from the current point, in either direction. */
function arcTo(r: number, from: number, to: number): string {
  const steps = Math.ceil(Math.abs(to - from) / 120);
  const sweep = to > from ? 1 : 0;
  let path = "";
  for (let step = 1; step <= steps; step++) {
    path += `A${r} ${r} 0 0 ${sweep} ${point(r, from + ((to - from) * step) / steps)}`;
  }
  return path;
}

/** A filled piece of a ring around the origin, `r` being its middle, with its outer corners cut. */
export function bladePath(r: number, width: number, from: number, to: number, chamfer = 0): string {
  const span = spanOf(from, to);
  const inner = Math.max(0, r - width / 2);
  const outer = r + width / 2;
  if (!Number.isFinite(span) || span === 0 || width <= 0 || outer <= 0) return "";

  const end = from + span;
  if (span === 360) {
    // The hole runs the other way round, so the non-zero fill rule leaves it empty.
    return `M${point(outer, from)}${arcTo(outer, from, end)}ZM${point(inner, end)}${arcTo(inner, end, from)}Z`;
  }
  const cut = clamp(chamfer, 0, outer - inner);
  const cutDegrees = Math.min(span / 2, (cut / outer) * (180 / Math.PI));
  return (
    `M${point(inner, from)}L${point(outer - cut, from)}L${point(outer, from + cutDegrees)}` +
    `${arcTo(outer, from + cutDegrees, end - cutDegrees)}` +
    `L${point(outer - cut, end)}L${point(inner, end)}${arcTo(inner, end, from)}Z`
  );
}

/** Evenly spaced angles. A partial range has a mark on both ends; a full circle does not repeat. */
export function spread(count: number, from: number, to: number): number[] {
  const span = spanOf(from, to);
  const step = span === 360 ? span / count : span / Math.max(1, count - 1);
  return Array.from({ length: Math.max(0, Math.floor(count)) }, (_, i) => from + i * step);
}

export function radialLine(inner: number, outer: number, degrees: number): string {
  return `M${point(inner, degrees)}L${point(outer, degrees)}`;
}

/** Drawn as a dot when stroked with round caps. */
export function dot(r: number, degrees: number): string {
  return `M${point(r, degrees)}h.001`;
}
