"use client";

import { arcPath, clamp } from "@hudsmith/core";
import { useId, type ComponentPropsWithRef, type CSSProperties } from "react";
import { cx } from "../internal/cx.js";
import { readGauge, sectorPath, type GaugeRole, type SingleGaugeProps } from "./gauge.js";

export interface RingGaugeProps
  extends SingleGaugeProps, Omit<ComponentPropsWithRef<"div">, "children" | "role"> {
  /** Degrees covered from `min` to `max`. Below 360 the gap is centred at the bottom. */
  sweep?: number;
  /** `meter` for a level, `progressbar` for a task. Without a value it is always a progressbar. */
  role?: GaugeRole;
}

const C = 100;
const TICKS = 60;
const BRACKETS = [0, 120, 240].map((at) => sectorPath(C, C, 89, 97, at + 14, at + 62)).join("");

/** A circular gauge. The outer brackets carry a pointer to the current value. */
export function RingGauge({
  label,
  value,
  min,
  max,
  tone,
  format,
  sweep = 360,
  role = "meter",
  className,
  style,
  ...props
}: RingGaugeProps) {
  const id = useId();
  const { state, ratio, text, aria } = readGauge({ value, min, max, format });
  const span = Number.isFinite(sweep) ? clamp(sweep, 30, 360) : 360;
  const start = span === 360 ? 0 : -span / 2;
  const track = arcPath(C, C, 78, start, start + span);
  const tickCount = Math.round((TICKS * span) / 360);
  const ticks = Array.from({ length: tickCount + (span === 360 ? 0 : 1) }, (_, i) => {
    const at = start + (i * span) / tickCount;
    return sectorPath(C, C, i % 5 === 0 ? 60 : 64, 69, at - 0.45, at + 0.45);
  }).join("");
  const vars = { "--_ratio": ratio, "--_sweep": span, "--_start": `${start}deg` };

  return (
    <div
      aria-label={label}
      {...props}
      {...aria}
      role={state === "indeterminate" ? "progressbar" : role}
      className={cx("hud-ring-gauge", className)}
      style={{ ...vars, ...style } as CSSProperties}
      data-state={state}
      data-tone={tone}
    >
      <svg className="hud-ring-gauge__dial" viewBox="0 0 200 200" aria-hidden="true">
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
          <path className="hud-ring-gauge__reveal" d={track} pathLength={span} />
        </mask>
        <path className="hud-ring-gauge__track" d={track} />
        <path className="hud-ring-gauge__hairline" d={arcPath(C, C, 85, start, start + span)} />
        <path className="hud-ring-gauge__ticks" d={ticks} />
        <path className="hud-ring-gauge__ticks" data-lit="" d={ticks} mask={`url(#${id})`} />
        <path className="hud-ring-gauge__arc" d={track} pathLength={span} />
        <g className="hud-ring-gauge__carriage">
          <path className="hud-ring-gauge__brackets" d={BRACKETS} />
          <path className="hud-ring-gauge__pointer" d="M94.5 3H105.5L100 12.5Z" />
        </g>
        <path
          className="hud-ring-gauge__hairline"
          d={arcPath(C, C, 53, 28, 152) + arcPath(C, C, 53, 208, 332)}
        />
        <path
          className="hud-ring-gauge__accents"
          d={arcPath(C, C, 53, 60, 120) + arcPath(C, C, 53, 240, 300)}
        />
        <text
          className="hud-ring-gauge__value"
          x={C}
          y={C}
          fontSize={Math.min(32, 84 / (Math.max(1, text.length) * 0.62))}
        >
          {text}
        </text>
      </svg>
      <span className="hud-ring-gauge__label">{label}</span>
    </div>
  );
}
