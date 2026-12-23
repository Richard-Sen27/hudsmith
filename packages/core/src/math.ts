export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * The point on a circle at an angle in degrees, clockwise from the top.
 *
 * Rounded to six decimals: the last digits of Math.sin differ between JavaScript engines, which
 * would otherwise cause hydration mismatches when the result ends up in server-rendered attributes.
 */
export function polar(
  cx: number,
  cy: number,
  r: number,
  degrees: number,
): { x: number; y: number } {
  const radians = (degrees * Math.PI) / 180;
  return { x: round(cx + r * Math.sin(radians), 6), y: round(cy - r * Math.cos(radians), 6) };
}

/** Formats a path coordinate with three decimals, far below one device pixel. */
export function formatPoint(x: number, y: number): string {
  return `${round(x, 3)} ${round(y, 3)}`;
}

export function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  // Adding 0 turns -0 into 0.
  return Math.round(value * factor) / factor + 0;
}
