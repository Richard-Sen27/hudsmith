"use client";

import { arcPath, chamferPath } from "@hudsmith/core";
import { useId, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";
import { cx } from "../internal/cx.js";
import { useElementSize } from "../internal/useElementSize.js";
import { litCells, readGauge, sectorPath, type GaugeRole, type SingleGaugeProps } from "./gauge.js";

export interface CapsuleBarProps
  extends SingleGaugeProps, Omit<ComponentPropsWithRef<"div">, "children" | "role"> {
  /**
   * `chamfer`: large dial and a stepped casing. `round`: slim stadium with a heavy rail.
   * `socket`: the value sits inside the dial at the far end.
   */
  variant?: "chamfer" | "round" | "socket";
  fill?: "segments" | "solid";
  /** `progressbar` for a task, `meter` for a level. Without a value it is always a progressbar. */
  role?: GaugeRole;
}

/** Drawing height. The width follows from the element, so shapes never stretch. */
const H = 100;
const MIN_WIDTH = 320;
/** Used for server rendering, where there is no element to measure. */
const DEFAULT_WIDTH = 480;

interface Layout {
  casing: ReactNode;
  dial: { x: number; ring: number; ringWidth: number; core: number; broken?: boolean };
  /** The slot for the fill. `slant` is how far its right end leans. */
  slot: { x: number; y: number; width: number; height: number; slant: number };
  /** Width and gap of one cell. */
  cell: [width: number, gap: number];
  text: { x: number; size: number };
}

/** An ornate loader: casing, dial, fill and value readout. */
export function CapsuleBar({
  label,
  value,
  min,
  max,
  tone,
  format,
  variant = "chamfer",
  fill = "segments",
  role = "progressbar",
  className,
  style,
  ...props
}: CapsuleBarProps) {
  const id = useId();
  const [svgRef, size] = useElementSize<SVGSVGElement>();
  const { state, ratio, text, aria } = readGauge({ value, min, max, format });

  const measured = size.height > 0 ? (size.width / size.height) * H : DEFAULT_WIDTH;
  const width = Math.max(MIN_WIDTH, Math.round(measured));
  const { casing, dial, slot, cell, text: readout } = LAYOUTS[variant](width, text.length);

  const cells = fill === "segments" ? cellPaths(slot, cell) : null;
  const slotPath = slant(slot.x, slot.y, slot.width, slot.height, slot.slant);
  // The fill slides in from the left as one piece, so its leading edge keeps its shape.
  let shown = ratio > 0 ? (slot.slant + ratio * (slot.width - slot.slant)) / slot.width : 0;
  if (cells) {
    const lit = litCells(ratio, cells.length);
    const [cellWidth, gap] = cell;
    if (lit === cells.length) shown = 1;
    else shown = lit && (slot.slant + lit * (cellWidth + gap) - gap / 2) / slot.width;
  }
  const vars = { "--_ratio": ratio, "--_shown": shown };

  return (
    <div
      aria-label={label}
      {...props}
      {...aria}
      role={state === "indeterminate" ? "progressbar" : role}
      className={cx("hud-capsule-bar", className)}
      style={{ ...vars, ...style } as CSSProperties}
      data-variant={variant}
      data-fill={fill}
      data-state={state}
      data-tone={tone}
    >
      <span className="hud-capsule-bar__label">{label}</span>
      <svg
        ref={svgRef}
        className="hud-capsule-bar__drawing"
        viewBox={`0 0 ${width} ${H}`}
        preserveAspectRatio="xMinYMid meet"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${id}fill`}>
            <stop className="hud-capsule-bar__stop" offset="0" stopOpacity="0.4" />
            <stop className="hud-capsule-bar__stop" offset="0.75" stopOpacity="0.8" />
            <stop className="hud-capsule-bar__stop" offset="1" data-head="" />
          </linearGradient>
          <linearGradient id={`${id}scan`}>
            <stop className="hud-capsule-bar__stop" offset="0.55" stopOpacity="0" />
            <stop className="hud-capsule-bar__stop" offset="1" data-head="" />
          </linearGradient>
          <clipPath id={`${id}slot`}>
            <path d={cells ? cells.join("") : slotPath} />
          </clipPath>
        </defs>

        {casing}
        <Dial {...dial} id={`${id}dial`} />

        <path className="hud-capsule-bar__slot" d={cells ? cells.join("") : slotPath} />
        <g className="hud-capsule-bar__glow">
          <g clipPath={`url(#${id}slot)`}>
            <path
              className="hud-capsule-bar__fill"
              d={slotPath}
              fill={`url(#${id}${state === "indeterminate" ? "scan" : "fill"})`}
            />
          </g>
        </g>

        <text className="hud-capsule-bar__value" x={readout.x} y={H / 2} fontSize={readout.size}>
          {text}
        </text>
      </svg>
    </div>
  );
}

function Dial({ id, x, ring, ringWidth, core, broken }: Layout["dial"] & { id: string }) {
  const circle = arcPath(x, H / 2, ring, 0, 360);
  const half = ringWidth / 2;
  const pieces = broken
    ? [
        [4, 78],
        [86, 128],
        [136, 236],
        [244, 312],
        [320, 356],
      ]
        .map(([from = 0, to = 0]) => sectorPath(x, H / 2, ring - half, ring + half, from, to))
        .join("")
    : undefined;

  return (
    <>
      {pieces && (
        <clipPath id={id}>
          <path d={pieces} />
        </clipPath>
      )}
      <g clipPath={pieces && `url(#${id})`} strokeWidth={ringWidth}>
        <path className="hud-capsule-bar__ring" d={circle} />
        <path className="hud-capsule-bar__ring" data-lit="" d={circle} pathLength={360} />
      </g>
      {core > 0 && (
        <>
          <circle className="hud-capsule-bar__line" data-bold="" cx={x} cy={H / 2} r={core} />
          <circle className="hud-capsule-bar__core" cx={x} cy={H / 2} r={core - 5} />
        </>
      )}
    </>
  );
}

/** A bar whose right end leans. Its left end is upright. */
function slant(x: number, y: number, width: number, height: number, lean: number): string {
  return `M${x} ${y}H${x + width}L${x + width - lean} ${y + height}H${x}Z`;
}

/** Parallelograms leaning like the slot, as many as fit. */
function cellPaths(slot: Layout["slot"], [cellWidth, gap]: Layout["cell"]): string[] {
  const { x, y, width, height, slant: lean } = slot;
  const count = Math.max(1, Math.floor((width - lean + gap) / (cellWidth + gap)));
  return Array.from({ length: count }, (_, i) =>
    leaning(x + lean + i * (cellWidth + gap), y, cellWidth, height, lean),
  );
}

function leaning(x: number, y: number, width: number, height: number, lean: number): string {
  return `M${x} ${y}h${width}l${-lean} ${height}h${-width}Z`;
}

/** Short leaning strokes as used on the casing. */
function hatch(x: number, y: number, count: number, height = 6): string {
  return Array.from({ length: count }, (_, i) => leaning(x + i * 7, y, 4, height, 5)).join("");
}

/** The same path mirrored to the lower half. */
function Mirrored({ className, d }: { className: string; d: string }) {
  return (
    <>
      <path className={className} d={d} />
      <path className={className} d={d} transform={`matrix(1 0 0 -1 0 ${H})`} />
    </>
  );
}

const readoutWidth = (characters: number, size: number) => Math.max(4, characters) * size * 0.62;
const fitText = (characters: number, size: number, room: number) =>
  Math.min(size, room / (Math.max(1, characters) * 0.62));

const LINE = "hud-capsule-bar__line";
const BOLD = "hud-capsule-bar__bold";
const PLATE = "hud-capsule-bar__plate";

const LAYOUTS: Record<
  NonNullable<CapsuleBarProps["variant"]>,
  (width: number, characters: number) => Layout
> = {
  chamfer(w, characters) {
    const size = fitText(characters, 22, w * 0.3);
    const room = readoutWidth(characters, size);
    const a = Math.round(w * 0.36);
    const b = Math.round(w * 0.62);
    const slotEnd = w - 32 - room;
    return {
      casing: (
        <>
          <circle className={LINE} cx="50" cy="50" r="47" />
          <circle className={LINE} data-faint="" cx="50" cy="50" r="42" />
          <Mirrored
            className={LINE}
            d={`M86 20H${a}L${a + 8} 12H${b}L${b + 8} 20H${w - 16}L${w - 2} 34V50`}
          />
          <Mirrored className={LINE} d={`M91 27H${w - 19}L${w - 9} 37V50`} />
          <Mirrored className={BOLD} d={`M${w - 44} 20H${w - 16}L${w - 2} 34V42`} />
          <Mirrored className={PLATE} d={hatch(a + 14, 15, 6, 7)} />
          <Mirrored className={PLATE} d={`M${b - 34} 15H${b - 2}L${b + 5} 22H${b - 27}Z`} />
          <Mirrored
            className={PLATE}
            d={Array.from({ length: 9 }, (_, i) => `M${w - 78 + i * 4} 7h2.4v7h-2.4Z`).join("")}
          />
        </>
      ),
      dial: { x: 50, ring: 33, ringWidth: 10, core: 21, broken: true },
      slot: { x: 106, y: 35, width: slotEnd - 106, height: 30, slant: 0 },
      cell: [11, 4],
      text: { x: w - 18 - room / 2, size },
    };
  },

  round(w, characters) {
    const size = fitText(characters, 22, w * 0.3);
    const room = readoutWidth(characters, size);
    const railTop = Math.round(w * 0.46);
    const railBottom = Math.round(w * 0.3);
    const right = w - 40;
    return {
      casing: (
        <>
          <path
            className={LINE}
            d={arcPath(40, 50, 36, 180, 360) + `M40 14H${right}M40 86H${right}`}
          />
          <path
            className={LINE}
            data-faint=""
            d={`${arcPath(40, 50, 30, 180, 360)}H${right}${arcPath(right, 50, 30, 0, 180)}H40`}
          />
          <path
            className={BOLD}
            data-heavy=""
            d={`M${railTop} 15.5H${right}${arcPath(right, 50, 34.5, 0, 180).replace("M", "L")}H${railBottom}`}
          />
          <path
            className={PLATE}
            d={`M${railTop - 12} 13H${railTop + 1}V18H${railTop - 7}ZM${railBottom - 12} 87H${railBottom + 1}V82H${railBottom - 7}Z`}
          />
          <path className={PLATE} d={hatch(right - 62, 3, 8, 7)} />
          <path className={PLATE} d={`M58 8H${w * 0.24}L${w * 0.24 + 5} 12H63Z`} />
          <path
            className={LINE}
            data-faint=""
            d={`M${w * 0.55} 93H${w * 0.72}L${w * 0.72 + 5} 97H${w * 0.8}`}
          />
        </>
      ),
      dial: { x: 40, ring: 22, ringWidth: 4, core: 14 },
      slot: { x: 72, y: 33, width: w - 34 - room - 72, height: 34, slant: 16 },
      cell: [9, 5],
      text: { x: w - 22 - room / 2, size },
    };
  },

  socket(w, characters) {
    const x = w - 50;
    const slotEnd = w - 116;
    const steps = Array.from({ length: 11 }, (_, i) => {
      const at = 26 + ((slotEnd - 26) * i) / 10;
      return `M${at.toFixed(2)} 65V${i % 5 === 0 ? 71 : 68}`;
    }).join("");
    return {
      casing: (
        <>
          <Mirrored className={LINE} d={`M2 50V34L16 20H${x - 60}L${x - 48} 8H${x - 24}`} />
          <Mirrored className={BOLD} d={`M8 50V37L19 26H${x - 39}`} />
          <Mirrored className={LINE} d={`M14 50V39.5L21.5 32H${x - 42}`} />
          <Mirrored
            className={PLATE}
            d={`M${w * 0.3} 14H${w * 0.3 + 46}L${w * 0.3 + 41} 18H${w * 0.3 + 5}Z`}
          />
          <Mirrored className={PLATE} d={hatch(w * 0.3 + 58, 13, 5, 5)} />
          <circle className={LINE} cx={x} cy="50" r="48" />
          <circle className={LINE} data-faint="" cx={x} cy="50" r="36" />
          <path className={LINE} data-faint="" d={steps} />
          <path
            className={LINE}
            data-faint=""
            transform="translate(22 38)"
            d={chamferPath(slotEnd - 18, 22, 4)}
          />
        </>
      ),
      dial: { x, ring: 42, ringWidth: 5, core: 0 },
      slot: { x: 26, y: 42, width: slotEnd - 26, height: 14, slant: 0 },
      cell: [10, 3],
      text: { x, size: fitText(characters, 21, 60) },
    };
  },
};
