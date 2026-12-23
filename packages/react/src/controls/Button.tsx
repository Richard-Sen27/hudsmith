"use client";

import type { ComponentPropsWithRef, MouseEvent } from "react";
import { cx } from "../internal/cx.js";
import { Plate, type PlateEdge } from "./Plate.js";
import type { ControlTone } from "./tone.js";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: "solid" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  tone?: ControlTone;
  /** Blocks activation while work is running. The button keeps its focus and its width. */
  loading?: boolean;
}

const CUTS = {
  sm: { tl: 7, tr: 0, br: 7, bl: 0 },
  md: { tl: 9, tr: 0, br: 9, bl: 0 },
  lg: { tl: 12, tr: 0, br: 12, bl: 0 },
};
const EDGES: PlateEdge[] = [
  ["top", 0.58, 0.88],
  ["bottom", 0.12, 0.42],
];

/** A push button. Its `type` defaults to "button"; pass "submit" to send a form. */
export function Button({
  variant = "outline",
  size = "md",
  tone,
  loading = false,
  type = "button",
  className,
  children,
  onClick,
  ...props
}: ButtonProps) {
  // Not `disabled`: that would drop keyboard focus as soon as the work starts.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      {...props}
      type={type}
      className={cx("hud-button", className)}
      data-variant={variant}
      data-size={size}
      data-tone={tone}
      data-loading={loading || undefined}
      aria-busy={loading || props["aria-busy"]}
      aria-disabled={loading || props["aria-disabled"]}
      onClick={handleClick}
    >
      <Plate cuts={CUTS[size]} edges={EDGES} double={variant === "solid"} />
      <span className="hud-button__content">{children}</span>
      {loading && (
        <span className="hud-button__activity" aria-hidden="true">
          <span />
        </span>
      )}
    </button>
  );
}
