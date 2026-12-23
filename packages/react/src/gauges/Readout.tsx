import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "../internal/cx.js";
import type { GaugeProps } from "./gauge.js";

export interface ReadoutProps
  extends Pick<GaugeProps, "label" | "tone">, Omit<ComponentPropsWithRef<"dl">, "children"> {
  /** Shown as "N/A" when null or not finite. */
  value: number | null;
  unit?: ReactNode;
  /** Default: at most two decimals. */
  format?: (value: number) => string;
}

const twoDecimals = (value: number) => String(Math.round(value * 100) / 100);

/** A labelled number. Its size follows the font size. */
export function Readout({
  label,
  value,
  unit,
  tone,
  format = twoDecimals,
  className,
  ...props
}: ReadoutProps) {
  const known = value !== null && Number.isFinite(value);
  const text = known ? format(value) : "N/A";

  return (
    <dl {...props} className={cx("hud-readout", className)} data-tone={tone}>
      <dt className="hud-readout__label">{label}</dt>
      <dd className="hud-readout__value">
        <span className="hud-readout__digits">{text}</span>
        {known && unit !== undefined && <span className="hud-readout__unit"> {unit}</span>}
        {/* A new key restarts the flash, so it plays once per change. */}
        <span key={text} className="hud-readout__flash" aria-hidden="true" />
      </dd>
    </dl>
  );
}
