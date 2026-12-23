import type { ComponentProps } from "react";
import { arcPath, clamp } from "@hudsmith/core";
import { cx } from "../internal/cx.js";
import { bladePath, dot, radialLine, spanOf, spread } from "./geometry.js";
import type { Tone } from "./types.js";

/** All lengths are dial units: the dial is 200 units wide. */
interface PartOptions {
  tone?: Tone;
  /** Adds a halo. Costly on many large parts; keep it for the ones that matter. */
  glow?: boolean;
}

interface Range {
  /** Start angle in degrees clockwise from the top. */
  from?: number;
  /** End angle. Below `from`, the range wraps past the top. */
  to?: number;
}

type PathProps<Own> = Own &
  PartOptions &
  Omit<ComponentProps<"path">, keyof Own | keyof PartOptions | "d" | "children">;

function Part({
  name,
  tone,
  glow,
  lineWidth,
  className,
  style,
  ...props
}: PartOptions & { name: string; lineWidth?: number } & ComponentProps<"path">) {
  return (
    <path
      {...props}
      className={cx("hud-dial__part", `hud-dial__${name}`, className)}
      data-tone={tone}
      data-glow={glow || undefined}
      style={{ strokeWidth: lineWidth, ...style }}
    />
  );
}

export type RingProps = PathProps<{
  r: number;
  /** Line width. A hairline by default. */
  width?: number;
}>;

export function Ring({ r, width, ...props }: RingProps) {
  return <Part name="ring" d={arcPath(0, 0, r, 0, 360)} lineWidth={width} {...props} />;
}

export type ArcProps = PathProps<{
  r: number;
  from: number;
  to: number;
  width?: number;
}>;

/** For dots on its ends, add `Dots` with the same range and a count of 2. */
export function Arc({ r, from, to, width, ...props }: ArcProps) {
  return <Part name="arc" d={arcPath(0, 0, r, from, to)} lineWidth={width} {...props} />;
}

export type TicksProps = PathProps<
  Range & {
    /** Radius of the outer end. Ticks point inwards. */
    r: number;
    count: number;
    length?: number;
    /** Every how many ticks a longer one follows. */
    majorEvery?: number;
    majorLength?: number;
    width?: number;
  }
>;

export function Ticks({
  r,
  count,
  length = 3,
  majorEvery = 0,
  majorLength = length * 2,
  from = 0,
  to = 360,
  width,
  ...props
}: TicksProps) {
  const d = spread(count, from, to)
    .map((at, i) => radialLine(r - (i % majorEvery === 0 ? majorLength : length), r, at))
    .join("");
  return <Part name="ticks" d={d} lineWidth={width} {...props} />;
}

export type SegmentsProps = Omit<ComponentProps<"g">, "children" | "from" | "to"> &
  PartOptions &
  Range & {
    /** Radius of the middle of the band. */
    r: number;
    count: number;
    /** Thickness of the band. */
    width?: number;
    /** Space between two segments, in degrees. */
    gap?: number;
    /** How many segments are lit, from the start. All by default. */
    lit?: number;
  };

export function Segments({
  r,
  count,
  width = 4,
  gap = 1,
  lit = count,
  from = 0,
  to = 360,
  tone,
  glow,
  className,
  ...props
}: SegmentsProps) {
  const step = spanOf(from, to) / count;
  const segments = Array.from({ length: Math.max(0, Math.floor(count)) }, (_, i) =>
    bladePath(r, width, from + i * step + gap / 2, from + (i + 1) * step - gap / 2),
  );
  const split = clamp(Math.round(lit), 0, segments.length);
  return (
    <g {...props} className={cx("hud-dial__segments", className)} data-tone={tone}>
      <Part name="segment" d={segments.slice(split).join("")} data-lit="false" />
      <Part name="segment" d={segments.slice(0, split).join("")} data-lit="true" glow={glow} />
    </g>
  );
}

export type BladeProps = PathProps<{
  /** Radius of the middle of the blade. */
  r: number;
  from: number;
  to: number;
  /** Thickness of the blade. */
  width?: number;
  /** Size of the cut on its outer corners. */
  chamfer?: number;
  /** Draws the outline with a faint fill in place of a solid piece. */
  outline?: boolean;
}>;

export function Blade({
  r,
  from,
  to,
  width = 6,
  chamfer = width / 2,
  outline = false,
  ...props
}: BladeProps) {
  return (
    <Part
      name="blade"
      d={bladePath(r, width, from, to, chamfer)}
      data-outline={outline || undefined}
      {...props}
    />
  );
}

export type DotsProps = PathProps<
  Range & {
    r: number;
    count: number;
    /** Diameter of a dot. */
    size?: number;
  }
>;

export function Dots({ r, count, size = 1.6, from = 0, to = 360, ...props }: DotsProps) {
  const d = spread(count, from, to)
    .map((at) => dot(r, at))
    .join("");
  return <Part name="dots" d={d} lineWidth={size} {...props} />;
}

export type CrosshairProps = PathProps<{
  /** Reach of the four lines. */
  r?: number;
  /** Radius left free around the centre. */
  gap?: number;
  width?: number;
}>;

export function Crosshair({ r = 100, gap = 12, width, ...props }: CrosshairProps) {
  const d = [0, 90, 180, 270].map((at) => radialLine(gap, r, at)).join("");
  return <Part name="crosshair" d={d} lineWidth={width} {...props} />;
}
