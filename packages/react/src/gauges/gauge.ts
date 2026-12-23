import { arcPath, clamp, polar } from "@hudsmith/core";

export interface GaugeProps {
  /** Names the gauge, both on screen and for assistive technology. */
  label: string;
  min?: number;
  max?: number;
  tone?: "accent" | "warning" | "danger" | "success";
  /** Text for the current value. The ratio runs from 0 at `min` to 1 at `max`. Default: percent. */
  format?: (value: number, ratio: number) => string;
}

export interface SingleGaugeProps extends GaugeProps {
  /** Limited to `min`..`max`. Leave out or pass null while the amount of work is unknown. */
  value?: number | null;
}

export type GaugeRole = "meter" | "progressbar";

const NO_DATA = "N/A";
const percent = (_value: number, ratio: number) => `${Math.round(ratio * 100)}%`;

/** Turns any input into numbers that are safe to draw and to announce. */
export function readGauge({
  value,
  min = 0,
  max = 100,
  format = percent,
}: Pick<SingleGaugeProps, "value" | "min" | "max" | "format">) {
  const low = Number.isFinite(min) ? min : 0;
  const high = Number.isFinite(max) ? Math.max(low, max) : low;
  const range = { "aria-valuemin": low, "aria-valuemax": high };

  if (value === undefined || value === null) {
    return { state: "indeterminate", ratio: 0, text: "--", aria: range } as const;
  }
  if (Number.isNaN(value)) {
    // A broken sensor must not look like a reading of zero.
    const aria = { ...range, "aria-valuenow": low, "aria-valuetext": NO_DATA };
    return { state: "no-data", ratio: 0, text: NO_DATA, aria } as const;
  }
  const current = clamp(value, low, high);
  const ratio = high > low ? (current - low) / (high - low) : 0;
  const text = format(current, ratio);
  const aria = { ...range, "aria-valuenow": current, "aria-valuetext": text };
  return { state: "value", ratio, text, aria } as const;
}

/** Lit cells for a ratio. Only a true 0 is empty and only a true 1 is full. */
export function litCells(ratio: number, count: number): number {
  if (ratio <= 0) return 0;
  if (ratio >= 1) return count;
  return clamp(Math.round(ratio * count), 1, Math.max(1, count - 1));
}

export function cellCount(segments: number): number {
  return Number.isFinite(segments) ? Math.max(1, Math.round(segments)) : 1;
}

/** Closed outline of a ring segment between two radii, spanning less than 180 degrees. */
export function sectorPath(
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  from: number,
  to: number,
): string {
  const start = polar(cx, cy, inner, from);
  const end = polar(cx, cy, inner, to);
  return `${arcPath(cx, cy, outer, from, to)}L${end.x} ${end.y}A${inner} ${inner} 0 0 0 ${start.x} ${start.y}Z`;
}
