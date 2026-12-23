"use client";

import { clamp } from "@hudsmith/core";
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
} from "react";
import { cx } from "../internal/cx.js";
import { FieldShell, useField, type FieldProps } from "./Field.js";
import { Plate } from "./Plate.js";
import type { ControlTone } from "./tone.js";

/** `className` and `style` go to the wrapper, everything else to the native range input. */
export interface SliderProps
  extends
    Omit<ComponentPropsWithRef<"input">, "type" | "value" | "defaultValue" | "min" | "max">,
    FieldProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  tone?: ControlTone;
  /** Text for a value, on screen and for screen readers, such as `(v) => `${v} km``. */
  formatValue?: (value: number) => string;
}

const CUTS = { tl: 8, tr: 8, br: 8, bl: 8 };

export function Slider({
  label,
  hint,
  error,
  value,
  min = 0,
  max = 100,
  // The browser's own default.
  defaultValue = min + (max - min) / 2,
  tone,
  formatValue,
  className,
  style,
  onChange,
  ref,
  ...props
}: SliderProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const field = useField({ hint, error }, props);

  // A form reset changes the input without a change event, right after the reset event.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const handleReset = (event: Event) => {
      if (event.target !== input.current?.form) return;
      timer = setTimeout(() => {
        if (input.current) setUncontrolled(input.current.valueAsNumber);
      });
    };
    document.addEventListener("reset", handleReset);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("reset", handleReset);
    };
  }, []);

  const current = clamp(value ?? uncontrolled, min, max);
  const ratio = max > min ? (current - min) / (max - min) : 0;

  return (
    <FieldShell
      {...{ field, label, hint, error, tone, style }}
      className={cx("hud-slider", className)}
      aside={
        // The input already announces its value.
        <span className="hud-slider__value" aria-hidden="true">
          {formatValue ? formatValue(current) : current}
        </span>
      }
    >
      <div className="hud-slider__box" style={{ "--_ratio": ratio } as CSSProperties}>
        <span className="hud-slider__rail" aria-hidden="true" />
        <input
          aria-valuetext={formatValue?.(current)}
          {...props}
          {...field.control}
          {...(value === undefined ? { defaultValue } : { value })}
          ref={input}
          type="range"
          min={min}
          max={max}
          className="hud-slider__input"
          onChange={(event) => {
            setUncontrolled(event.target.valueAsNumber);
            onChange?.(event);
          }}
        />
        <Plate cuts={CUTS} />
      </div>
    </FieldShell>
  );
}
