"use client";

import { chamferPath, type ChamferCuts } from "@hudsmith/core";
import { useElementSize } from "../internal/useElementSize.js";

type Side = "top" | "right" | "bottom" | "left";

/** A thick accent on one side, from and to as fractions of the straight part of that side. */
export type PlateEdge = readonly [side: Side, from: number, to: number];

interface PlateProps {
  cuts: Required<ChamferCuts>;
  edges?: readonly PlateEdge[];
  /** Fills the wedge behind these chamfers. */
  corners?: readonly (keyof ChamferCuts)[];
  /** Adds a parallel line inside the outline. */
  double?: boolean;
}

const EDGE_DEPTH = 3;
/** Shorter accents look like crumbs, for example on an icon button. */
const MIN_EDGE_LENGTH = 10;
const CORNER_DEPTH = 5;
const FOCUS_OFFSET = 5;

/**
 * The chamfered surface behind a control. The outline and the focus ring are drawn, not clipped, so
 * both stay whole at every corner. Its parent must be positioned and isolated.
 */
export function Plate({ cuts, edges = [], corners = [], double = false }: PlateProps) {
  const [ref, { width, height }] = useElementSize<SVGSVGElement>();
  const measured = width > 0 && height > 0;

  return (
    <svg ref={ref} className="hud-plate" aria-hidden="true" focusable="false">
      {measured && (
        <>
          <path className="hud-plate__body" d={chamferPath(width, height, cuts, 0.75)} />
          {double && (
            <path className="hud-plate__inner" d={chamferPath(width, height, cuts, 4.5)} />
          )}
          {corners.map((corner) => (
            <path
              key={corner}
              className="hud-plate__corner"
              d={cornerPath(width, height, corner, cuts[corner])}
            />
          ))}
          {edges.map(([side, from, to]) => (
            <path
              key={`${side}${from}`}
              className="hud-plate__edge"
              data-side={side}
              d={edgePath(width, height, cuts, side, from, to)}
            />
          ))}
          <path className="hud-plate__focus" d={chamferPath(width, height, cuts, -FOCUS_OFFSET)} />
        </>
      )}
    </svg>
  );
}

/** A flat trapezoid that sits on the outline and points outwards. */
function edgePath(
  width: number,
  height: number,
  { tl, tr, br, bl }: Required<ChamferCuts>,
  side: Side,
  from: number,
  to: number,
): string {
  const horizontal = side === "top" || side === "bottom";
  const [before, after] = { top: [tl, tr], right: [tr, br], bottom: [bl, br], left: [tl, bl] }[
    side
  ] as [number, number];
  const straight = Math.max(0, (horizontal ? width : height) - before - after);
  const start = before + straight * from;
  const end = before + straight * to;
  if (end - start < MIN_EDGE_LENGTH) return "";
  const inner = side === "top" || side === "left" ? 1.5 : (horizontal ? height : width) - 1.5;
  const outer = side === "top" || side === "left" ? inner - EDGE_DEPTH : inner + EDGE_DEPTH;

  const points = [
    [start, inner],
    [start + EDGE_DEPTH, outer],
    [end - EDGE_DEPTH, outer],
    [end, inner],
  ] as const;
  return `M${points.map(([along, across]) => (horizontal ? point(along, across) : point(across, along))).join("L")}Z`;
}

function cornerPath(width: number, height: number, corner: keyof ChamferCuts, cut: number): string {
  const x = (distance: number) =>
    corner === "tl" || corner === "bl" ? distance : width - distance;
  const y = (distance: number) =>
    corner === "tl" || corner === "tr" ? distance : height - distance;
  const far = cut + CORNER_DEPTH;
  return `M${[point(x(0), y(cut)), point(x(cut), y(0)), point(x(far), y(0)), point(x(0), y(far))].join("L")}Z`;
}

function point(x: number, y: number): string {
  return `${Number(x.toFixed(2))} ${Number(y.toFixed(2))}`;
}
