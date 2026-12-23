"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "../internal/cx.js";
import { Hatch } from "./Hatch.js";
import { Outline } from "./Outline.js";
import { screenShapes, type HudScreenVariant } from "./shapes.js";
import type { Tone } from "./tone.js";

export interface HudScreenProps extends ComponentPropsWithRef<"div"> {
  /**
   * - `cockpit`: heavy bars along the top and bottom
   * - `visor`: a light line with deep bays for header and footer
   */
  variant?: HudScreenVariant;
  tone?: Tone;
  /** Brightens the border. A light runs around it once when this turns on. */
  active?: boolean;
  /** Decoration behind the content, such as a `DotGrid`. */
  backdrop?: ReactNode;
  /** One short line in the bay at the top centre. */
  header?: ReactNode;
  /** One short line in the bay at the bottom centre. */
  footer?: ReactNode;
}

/** A cockpit border around a whole screen. At least as tall as the viewport unless CSS says otherwise. */
export function HudScreen({
  variant = "cockpit",
  tone,
  active = false,
  backdrop,
  header,
  footer,
  className,
  children,
  ...props
}: HudScreenProps) {
  return (
    <div
      {...props}
      className={cx("hud-screen", className)}
      data-variant={variant}
      data-tone={tone}
      data-active={active || undefined}
    >
      <Outline shape={screenShapes[variant]} backdrop={backdrop} />
      {variant === "cockpit" &&
        ["tl", "tr", "br", "bl"].map((corner) => (
          <Hatch key={corner} className="hud-screen__hatch" data-corner={corner} />
        ))}
      <div className="hud-screen__bay">{header}</div>
      <div className="hud-screen__content">{children}</div>
      <div className="hud-screen__bay">{footer}</div>
    </div>
  );
}
