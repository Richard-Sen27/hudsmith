import type { ComponentProps } from "react";
import { cx } from "../internal/cx.js";
import type { Tone } from "./types.js";

export interface DialProps extends ComponentProps<"svg"> {
  /** Width and height, in pixels or as a CSS length. Fills its container by default. */
  size?: number | string;
  tone?: Tone;
  /** Accessible name. A dial without one is decoration and hidden from assistive technology. */
  label?: string;
}

/**
 * Root for ring parts. Its coordinates run from -100 to 100 with the origin in the centre, so a
 * part with `r={100}` touches the edge. Angles are degrees clockwise from the top.
 */
export function Dial({ size, tone, label, className, style, ...props }: DialProps) {
  const named = Boolean(label ?? props["aria-label"] ?? props["aria-labelledby"]);
  return (
    <svg
      viewBox="-100 -100 200 200"
      role={named ? "img" : undefined}
      aria-label={label}
      aria-hidden={named ? undefined : true}
      {...props}
      className={cx("hud-dial", className)}
      data-tone={tone}
      style={{ inlineSize: size, ...style }}
    />
  );
}
