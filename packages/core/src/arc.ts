import { formatPoint, polar, round } from "./math.js";

const MAX_STEP = 120;

/**
 * SVG path data for a ring segment, meant to be stroked. It runs clockwise from `from` to `to`, both
 * in degrees clockwise from the top.
 *
 * A `to` below `from` wraps past the top, so 270 to 90 is the upper half. A span of 360 or more is a
 * closed circle. Returns an empty string, which SVG renders as nothing, for an empty span, a radius
 * that is not positive, or any value that is not finite.
 */
export function arcPath(cx: number, cy: number, r: number, from: number, to: number): string {
  if (![cx, cy, r, from, to].every(Number.isFinite) || r <= 0) return "";

  const span = to - from;
  const sweep = span >= 0 ? Math.min(span, 360) : ((span % 360) + 360) % 360;
  if (sweep === 0) return "";

  const pointAt = (degrees: number) => {
    const { x, y } = polar(cx, cy, r, degrees);
    return formatPoint(x, y);
  };

  // One SVG arc command cannot draw a full circle, and is imprecise near 180° and 360°, where tiny
  // changes to its end points move the whole arc. Short steps avoid all three cases.
  const steps = Math.ceil(sweep / MAX_STEP);
  const radius = round(r, 3);
  let path = `M${pointAt(from)}`;
  for (let step = 1; step <= steps; step++) {
    path += `A${radius} ${radius} 0 0 1 ${pointAt(from + (sweep * step) / steps)}`;
  }
  return sweep === 360 ? `${path}Z` : path;
}
