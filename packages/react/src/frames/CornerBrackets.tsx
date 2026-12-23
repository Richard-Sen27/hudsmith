import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx.js";
import type { Tone } from "./tone.js";

export interface CornerBracketsProps extends ComponentPropsWithRef<"div"> {
  tone?: Tone;
  /** Closes the brackets in on the content, like a target lock. */
  active?: boolean;
}

const corners = ["tl", "tr", "br", "bl"];

/** Marks only the corners around its children. Set their size with `--hud-bracket-size`. */
export function CornerBrackets({
  tone,
  active = false,
  className,
  children,
  ...props
}: CornerBracketsProps) {
  return (
    <div
      {...props}
      className={cx("hud-brackets", className)}
      data-tone={tone}
      data-active={active || undefined}
    >
      {corners.map((corner) => (
        <svg
          key={corner}
          className="hud-brackets__corner"
          data-corner={corner}
          viewBox="0 0 28 28"
          aria-hidden="true"
        >
          <path d="M0 21V8L8 0H28L25 3H9.2L3 9.2V18Z" />
        </svg>
      ))}
      {children}
    </div>
  );
}
