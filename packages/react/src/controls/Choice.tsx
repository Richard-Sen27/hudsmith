"use client";

import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import { cx } from "../internal/cx.js";
import { hasContent } from "./Field.js";
import type { ControlTone } from "./tone.js";

/** `className` and `style` go to the wrapper, everything else to the native input. */
export interface ChoiceProps extends Omit<ComponentPropsWithRef<"input">, "type" | "children"> {
  /** Visible label. Without one, pass `aria-label` or `aria-labelledby`. */
  label?: ReactNode;
  hint?: ReactNode;
  tone?: ControlTone;
}

interface ChoiceShellProps extends ChoiceProps {
  type: "checkbox" | "radio";
  /** The drawing, which reads its state from the input before it. */
  mark: ReactNode;
}

/** A native checkbox or radio button with a drawn mark. The whole label row is the target. */
export function Choice({
  type,
  mark,
  label,
  hint,
  tone,
  className,
  style,
  ...props
}: ChoiceShellProps) {
  const hintId = useId();
  return (
    <div className={cx("hud-choice", className)} style={style} data-tone={tone}>
      <label className="hud-choice__row">
        <span className="hud-choice__control">
          <input
            {...props}
            type={type}
            className="hud-choice__input"
            aria-describedby={
              cx(props["aria-describedby"], hasContent(hint) && hintId) || undefined
            }
          />
          {mark}
        </span>
        {hasContent(label) && <span className="hud-choice__label">{label}</span>}
      </label>
      {hasContent(hint) && (
        <div className="hud-choice__hint" id={hintId}>
          {hint}
        </div>
      )}
    </div>
  );
}
