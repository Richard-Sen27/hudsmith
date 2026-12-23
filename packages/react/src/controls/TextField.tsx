"use client";

import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx.js";
import { FieldShell, useField, type FieldProps } from "./Field.js";
import { Plate, type PlateEdge } from "./Plate.js";

/** `className` and `style` go to the wrapper, everything else to the native input. */
export interface TextFieldProps extends ComponentPropsWithRef<"input">, FieldProps {}

/** `className` and `style` go to the wrapper, everything else to the native textarea. */
export interface TextAreaProps extends ComponentPropsWithRef<"textarea">, FieldProps {}

const CUTS = { tl: 0, tr: 9, br: 0, bl: 9 };
// The bottom right corner stays square for the browser's resize handle.
const AREA_CUTS = { tl: 0, tr: 12, br: 0, bl: 12 };
const EDGES: PlateEdge[] = [["left", 0.1, 0.9]];
const AREA_EDGES: PlateEdge[] = [["left", 0.05, 0.4]];

export function TextField({ label, hint, error, className, style, ...props }: TextFieldProps) {
  const field = useField({ hint, error }, props);
  return (
    <FieldShell
      {...{ field, label, hint, error, style }}
      required={props.required}
      className={cx("hud-text-field", className)}
    >
      <div className="hud-field__box">
        <input {...props} {...field.control} className="hud-field__input" />
        <Plate cuts={CUTS} edges={EDGES} />
      </div>
    </FieldShell>
  );
}

export function TextArea({
  label,
  hint,
  error,
  className,
  style,
  rows = 4,
  ...props
}: TextAreaProps) {
  const field = useField({ hint, error }, props);
  return (
    <FieldShell
      {...{ field, label, hint, error, style }}
      required={props.required}
      className={cx("hud-text-area", className)}
    >
      <div className="hud-field__box">
        <textarea {...props} {...field.control} rows={rows} className="hud-field__input" />
        <Plate cuts={AREA_CUTS} edges={AREA_EDGES} />
      </div>
    </FieldShell>
  );
}
