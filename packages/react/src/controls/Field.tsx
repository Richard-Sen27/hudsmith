"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { cx } from "../internal/cx.js";
import type { ControlTone } from "./tone.js";

export interface FieldProps {
  /** Visible label. Without one, pass `aria-label` or `aria-labelledby`. */
  label?: ReactNode;
  hint?: ReactNode;
  /** Marks the field as invalid and says why. */
  error?: ReactNode;
}

interface NativeFieldProps {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling";
}

export const hasContent = (node: ReactNode) => node != null && node !== false && node !== "";

/** Ids and ARIA attributes that tie a control to its label, hint and error. */
export function useField({ hint, error }: FieldProps, native: NativeFieldProps) {
  const generated = useId();
  const id = native.id ?? generated;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const invalid = hasContent(error);
  return {
    hintId,
    errorId,
    control: {
      id,
      "aria-describedby":
        cx(native["aria-describedby"], hasContent(hint) && hintId, invalid && errorId) || undefined,
      "aria-invalid": invalid || native["aria-invalid"],
    },
  };
}

interface FieldShellProps extends FieldProps {
  field: ReturnType<typeof useField>;
  required?: boolean;
  tone?: ControlTone;
  aside?: ReactNode;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function FieldShell({
  field,
  label,
  hint,
  error,
  required,
  tone,
  aside,
  className,
  style,
  children,
}: FieldShellProps) {
  return (
    <div
      className={cx("hud-field", className)}
      style={style}
      data-tone={tone}
      data-invalid={hasContent(error) || undefined}
    >
      {(hasContent(label) || aside) && (
        <div className="hud-field__header">
          {hasContent(label) && (
            <label className="hud-field__label" htmlFor={field.control.id}>
              {label}
              {required && <RequiredMark />}
            </label>
          )}
          {aside}
        </div>
      )}
      {children}
      <FieldMessages field={field} hint={hint} error={error} />
    </div>
  );
}

export function RequiredMark() {
  return (
    <span className="hud-field__required" aria-hidden="true">
      *
    </span>
  );
}

export function FieldMessages({
  field,
  hint,
  error,
}: Pick<FieldShellProps, "field" | "hint" | "error">) {
  return (
    <>
      {hasContent(hint) && (
        <div className="hud-field__hint" id={field.hintId}>
          {hint}
        </div>
      )}
      {/* Always present, because a live region only announces changes made after it exists. */}
      <div aria-live="polite">
        {hasContent(error) && (
          <div className="hud-field__error" id={field.errorId}>
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M6 0.5 12 11.5H0ZM5.3 4.2V8H6.7V4.2ZM5.3 9V10.3H6.7V9Z" fillRule="evenodd" />
            </svg>
            {error}
          </div>
        )}
      </div>
    </>
  );
}
