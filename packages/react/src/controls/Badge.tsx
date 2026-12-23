"use client";

import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx.js";
import { Plate } from "./Plate.js";
import type { ControlTone } from "./tone.js";

export interface BadgeProps extends ComponentPropsWithRef<"span"> {
  variant?: "outline" | "solid";
  tone?: ControlTone;
}

const CUTS = { tl: 0, tr: 6, br: 0, bl: 6 };

export function Badge({ variant = "outline", tone, className, children, ...props }: BadgeProps) {
  return (
    <span {...props} className={cx("hud-badge", className)} data-variant={variant} data-tone={tone}>
      <Plate cuts={CUTS} />
      {children}
    </span>
  );
}
