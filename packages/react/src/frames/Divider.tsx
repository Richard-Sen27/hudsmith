"use client";

import { useId, type ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx.js";
import type { Tone } from "./tone.js";

export interface DividerProps extends ComponentPropsWithRef<"div"> {
  orientation?: "horizontal" | "vertical";
  tone?: Tone;
}

/** A separator line. Children become its label. */
export function Divider({
  orientation = "horizontal",
  tone,
  className,
  children,
  ...props
}: DividerProps) {
  const labelId = useId();
  const labelled = children !== undefined && children !== null && children !== false;

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-labelledby={labelled ? labelId : undefined}
      {...props}
      className={cx("hud-divider", className)}
      data-orientation={orientation}
      data-tone={tone}
    >
      {labelled && (
        <span id={labelId} className="hud-divider__label">
          {children}
        </span>
      )}
    </div>
  );
}
