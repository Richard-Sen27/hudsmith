"use client";

import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx.js";
import { FieldShell, useField, type FieldProps } from "./Field.js";
import { Plate, type PlateEdge } from "./Plate.js";

/**
 * Takes native `<option>` children. `className` and `style` go to the wrapper, everything else to
 * the native select.
 */
export interface SelectProps
  extends Omit<ComponentPropsWithRef<"select">, "multiple" | "size">, FieldProps {}

const CUTS = { tl: 0, tr: 9, br: 0, bl: 9 };
const EDGES: PlateEdge[] = [["left", 0.1, 0.9]];

export function Select({ label, hint, error, className, style, children, ...props }: SelectProps) {
  const field = useField({ hint, error }, props);
  return (
    <FieldShell
      {...{ field, label, hint, error, style }}
      required={props.required}
      className={cx("hud-select", className)}
    >
      <div className="hud-field__box">
        <select {...props} {...field.control} className="hud-field__input">
          {children}
        </select>
        <svg className="hud-select__arrow" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 4.5H14L8 10.5Z" />
          <path d="M4.5 13H11.5" />
        </svg>
        <Plate cuts={CUTS} edges={EDGES} />
      </div>
    </FieldShell>
  );
}
