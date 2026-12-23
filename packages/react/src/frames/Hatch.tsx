"use client";

import { useId, type ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx.js";
import type { Tone } from "./tone.js";

export interface HatchProps extends Omit<ComponentPropsWithRef<"svg">, "children"> {
  /** Distance between stripes in pixels. */
  pitch?: number;
  tone?: Tone;
}

/** Decorative diagonal stripes. A strip by default; size it with CSS. */
export function Hatch({ pitch = 8, tone, className, ...props }: HatchProps) {
  const id = useId();
  const p = pitch;

  return (
    <svg aria-hidden="true" {...props} className={cx("hud-hatch", className)} data-tone={tone}>
      <pattern id={id} width={p} height={p} patternUnits="userSpaceOnUse">
        {/* The outer two lines complete the stripe where it crosses the corners of the tile. */}
        <path
          d={`M${-p} ${p}L${p} ${-p}M0 ${p}L${p} 0M0 ${2 * p}L${2 * p} 0`}
          fill="none"
          stroke="currentColor"
          strokeWidth={p * 0.32}
        />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
