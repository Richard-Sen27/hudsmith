import type { ComponentPropsWithRef, CSSProperties } from "react";
import { cx } from "../internal/cx.js";
import { cellCount, litCells, readGauge, type GaugeProps } from "./gauge.js";

export interface EqualizerProps
  extends GaugeProps, Omit<ComponentPropsWithRef<"div">, "children" | "role"> {
  values: readonly number[];
  /**
   * One name per bar. Named bars are read out as separate meters; without names the whole
   * equalizer is announced as one picture.
   */
  names?: readonly string[];
  /** Number of cells per bar. */
  segments?: number;
}

/** Vertical bars for a list of values. */
export function Equalizer({
  label,
  values,
  names,
  min,
  max,
  tone,
  format,
  segments = 14,
  className,
  style,
  ...props
}: EqualizerProps) {
  const count = cellCount(segments);

  return (
    <div
      aria-label={label}
      {...props}
      role={names ? "group" : "img"}
      className={cx("hud-equalizer", className)}
      style={{ "--_count": count, ...style } as CSSProperties}
      data-tone={tone}
    >
      <span className="hud-equalizer__label" aria-hidden="true">
        {label}
      </span>
      <div className="hud-equalizer__bars">
        {values.map((value, index) => {
          const { ratio, state, aria } = readGauge({ value, min, max, format });
          const name = names?.[index];
          const meter = names && { ...aria, role: "meter", "aria-label": name ?? `${index + 1}` };
          return (
            <div
              key={index}
              {...meter}
              className="hud-equalizer__bar"
              data-state={state}
              style={{ "--_lit": litCells(ratio, count) } as CSSProperties}
            >
              <span className="hud-equalizer__cells" aria-hidden="true">
                <span className="hud-equalizer__fill" />
              </span>
              {names && (
                <span className="hud-equalizer__name" aria-hidden="true">
                  {name}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
