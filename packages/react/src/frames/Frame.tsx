"use client";

import type { ChamferCuts } from "@hudsmith/core";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "../internal/cx.js";
import { Outline } from "./Outline.js";
import { frameShape, type FrameVariant } from "./shapes.js";
import type { Tone } from "./tone.js";

export interface FrameProps extends ComponentPropsWithRef<"div"> {
  /**
   * - `standard`: two large chamfers with solid accents
   * - `notch`: a step cut out of the bottom right
   * - `console`: raised tabs on all edges, for wide boxes
   * - `rail`: long side accents, for tall boxes
   * - `line`: a single quiet line, for nesting
   */
  variant?: FrameVariant;
  /** Corner cuts in pixels, for all corners or per corner. Omitted corners keep the variant's. */
  cuts?: number | ChamferCuts;
  tone?: Tone;
  /** Brightens the frame. A light runs around the outline once when this turns on. */
  active?: boolean;
  /** Decoration clipped to the outline, such as a `DotGrid`. */
  backdrop?: ReactNode;
}

/** A box with a HUD outline that follows the size of its children. */
export function Frame({
  variant = "standard",
  cuts,
  tone,
  active = false,
  backdrop,
  className,
  children,
  ...props
}: FrameProps) {
  return (
    <div
      {...props}
      className={cx("hud-frame", className)}
      data-variant={variant}
      data-tone={tone}
      data-active={active || undefined}
    >
      <Outline shape={frameShape(variant, cuts)} backdrop={backdrop} />
      {children}
    </div>
  );
}
