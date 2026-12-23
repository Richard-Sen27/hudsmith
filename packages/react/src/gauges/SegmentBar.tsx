import type { ComponentPropsWithRef, CSSProperties } from "react";
import { cx } from "../internal/cx.js";
import { cellCount, litCells, readGauge, type GaugeRole, type SingleGaugeProps } from "./gauge.js";

export interface SegmentBarProps
  extends SingleGaugeProps, Omit<ComponentPropsWithRef<"div">, "children" | "role"> {
  orientation?: "horizontal" | "vertical";
  /** Number of cells. */
  segments?: number;
  /** `meter` for a level, `progressbar` for a task. Without a value it is always a progressbar. */
  role?: GaugeRole;
}

/** A bar of cells with a marker that rides on the exact value. */
export function SegmentBar({
  label,
  value,
  min,
  max,
  tone,
  format,
  orientation = "horizontal",
  segments = 24,
  role = "meter",
  className,
  style,
  ...props
}: SegmentBarProps) {
  const { state, ratio, text, aria } = readGauge({ value, min, max, format });
  const count = cellCount(segments);
  const vars = { "--_ratio": ratio, "--_count": count, "--_lit": litCells(ratio, count) };

  return (
    <div
      aria-label={label}
      {...props}
      {...aria}
      role={state === "indeterminate" ? "progressbar" : role}
      className={cx("hud-segment-bar", className)}
      style={{ ...vars, ...style } as CSSProperties}
      data-orientation={orientation}
      data-state={state}
      data-tone={tone}
    >
      <span className="hud-segment-bar__label">{label}</span>
      <span className="hud-segment-bar__value">{text}</span>
      <span className="hud-segment-bar__track" aria-hidden="true">
        <span className="hud-segment-bar__glow">
          <span className="hud-segment-bar__cells">
            <span className="hud-segment-bar__fill" />
          </span>
        </span>
        <span className="hud-segment-bar__marker" />
      </span>
    </div>
  );
}
