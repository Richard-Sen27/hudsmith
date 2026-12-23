"use client";

import { useId, type ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx.js";
import type { Tone } from "./tone.js";

export interface DotGridProps extends Omit<ComponentPropsWithRef<"svg">, "children"> {
  /** Distance between dots in pixels. Sizes that are multiples of it show whole dots only. */
  pitch?: number;
  tone?: Tone;
}

/** A decorative grid of dots. Fills its container by default; size it with CSS. */
export function DotGrid({ pitch = 16, tone, className, ...props }: DotGridProps) {
  const id = useId();

  return (
    <svg aria-hidden="true" {...props} className={cx("hud-dot-grid", className)} data-tone={tone}>
      <pattern id={id} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
        <circle
          cx={pitch / 2}
          cy={pitch / 2}
          r={Math.max(0.75, pitch * 0.06)}
          fill="currentColor"
        />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
