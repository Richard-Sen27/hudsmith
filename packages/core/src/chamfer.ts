import { clamp, formatPoint } from "./math.js";

/** Length cut off both edges at each corner. Omitted corners stay square. */
export interface ChamferCuts {
  tl?: number;
  tr?: number;
  br?: number;
  bl?: number;
}

type Corners = Required<ChamferCuts>;

/**
 * SVG path data for a `width` x `height` rectangle at the origin with 45° chamfered corners.
 *
 * Each cut is limited to the shorter side. If two cuts still do not fit on a shared edge, all cuts
 * shrink by the same factor, as CSS does for `border-radius`. Negative and NaN cuts count as 0.
 *
 * `inset` moves the outline inwards by the same distance on every side, diagonals included. Use half
 * the stroke width to keep a stroke inside the box, or more for a parallel inner line.
 *
 * Returns an empty string, which SVG renders as nothing, if no area is left or a size is not finite.
 */
export function chamferPath(
  width: number,
  height: number,
  cuts: number | ChamferCuts,
  inset = 0,
): string {
  const innerWidth = width - 2 * inset;
  const innerHeight = height - 2 * inset;
  if (![width, height, inset].every(Number.isFinite)) return "";
  if (Math.min(width, height, innerWidth, innerHeight) <= 0) return "";

  const all = typeof cuts === "number" ? cuts : 0;
  const { tl = all, tr = all, br = all, bl = all } = typeof cuts === "number" ? {} : cuts;
  const outer = fit({ tl, tr, br, bl }, width, height);
  // Seen from the inset corner, a diagonal moved inwards by `inset` cuts off this much less.
  const shift = inset * (2 - Math.SQRT2);
  const shrink = (cut: number) => (cut > 0 ? cut - shift : 0);
  const c = fit(
    { tl: shrink(outer.tl), tr: shrink(outer.tr), br: shrink(outer.br), bl: shrink(outer.bl) },
    innerWidth,
    innerHeight,
  );

  const right = width - inset;
  const bottom = height - inset;
  // Math.max keeps floating-point error from letting two cuts cross when they meet exactly.
  const points = [
    formatPoint(inset + c.tl, inset),
    formatPoint(Math.max(inset + c.tl, right - c.tr), inset),
    formatPoint(right, inset + c.tr),
    formatPoint(right, Math.max(inset + c.tr, bottom - c.br)),
    formatPoint(Math.max(inset + c.bl, right - c.br), bottom),
    formatPoint(inset + c.bl, bottom),
    formatPoint(inset, Math.max(inset + c.tl, bottom - c.bl)),
    formatPoint(inset, inset + c.tl),
  ];
  // Square corners and cuts that meet produce the same point twice in a row.
  const distinct = points.filter((point, index) => point !== points[(index + 1) % points.length]);
  return `M${distinct.join("L")}Z`;
}

function fit(cuts: Corners, width: number, height: number): Corners {
  const limit = (cut: number) => (cut > 0 ? clamp(cut, 0, Math.min(width, height)) : 0);
  const tl = limit(cuts.tl);
  const tr = limit(cuts.tr);
  const br = limit(cuts.br);
  const bl = limit(cuts.bl);
  // An edge without cuts divides by zero, which gives Infinity and so never wins.
  const scale = Math.min(
    1,
    width / (tl + tr),
    width / (bl + br),
    height / (tl + bl),
    height / (tr + br),
  );
  return { tl: tl * scale, tr: tr * scale, br: br * scale, bl: bl * scale };
}
