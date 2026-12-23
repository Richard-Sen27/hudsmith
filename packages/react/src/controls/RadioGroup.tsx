"use client";

import { arcPath } from "@hudsmith/core";
import {
  createContext,
  use,
  useId,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";
import { cx } from "../internal/cx.js";
import { Choice, type ChoiceProps } from "./Choice.js";
import { FieldMessages, hasContent, RequiredMark, useField, type FieldProps } from "./Field.js";

interface RadioGroupState {
  name: string;
  value?: string;
  defaultValue?: string;
  required?: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

const RadioGroupContext = createContext<RadioGroupState | null>(null);

export interface RadioGroupProps
  extends Omit<ComponentPropsWithRef<"fieldset">, "defaultValue" | "onChange">, FieldProps {
  /** Key of the value in form data. Generated if omitted. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  required?: boolean;
  orientation?: "vertical" | "horizontal";
  /** `Radio` elements, with any layout around them. */
  children: ReactNode;
}

export function RadioGroup({
  label,
  hint,
  error,
  name,
  value,
  defaultValue,
  onValueChange,
  required,
  orientation = "vertical",
  className,
  children,
  ...props
}: RadioGroupProps) {
  const generatedName = useId();
  const field = useField({ hint, error }, props);
  const state: RadioGroupState = {
    name: name ?? generatedName,
    value,
    defaultValue,
    required,
    onChange: (event) => onValueChange?.(event.target.value),
  };

  return (
    <fieldset
      {...props}
      {...field.control}
      role="radiogroup"
      aria-required={required}
      className={cx("hud-field hud-radio-group", className)}
      data-invalid={hasContent(error) || undefined}
    >
      {hasContent(label) && (
        <legend className="hud-field__label">
          {label}
          {required && <RequiredMark />}
        </legend>
      )}
      <div className="hud-radio-group__items" data-orientation={orientation}>
        <RadioGroupContext value={state}>{children}</RadioGroupContext>
      </div>
      <FieldMessages field={field} hint={hint} error={error} />
    </fieldset>
  );
}

export interface RadioProps extends Omit<
  ChoiceProps,
  "value" | "checked" | "defaultChecked" | "name" | "required"
> {
  value: string;
}

const LOCK = [arcPath(12, 12, 13.5, 20, 70), arcPath(12, 12, 13.5, 200, 250)].join("");

/** One option of a `RadioGroup`. */
export function Radio({ value, className, onChange, ...props }: RadioProps) {
  const group = use(RadioGroupContext);
  if (!group) throw new Error("Radio must be inside a RadioGroup");
  const checked =
    group.value === undefined
      ? { defaultChecked: group.defaultValue === value }
      : { checked: group.value === value };

  return (
    <Choice
      {...props}
      {...checked}
      type="radio"
      name={group.name}
      value={value}
      required={group.required}
      className={cx("hud-radio", className)}
      onChange={(event) => {
        onChange?.(event);
        group.onChange(event);
      }}
      mark={
        <svg className="hud-choice__mark" viewBox="0 0 24 24" aria-hidden="true">
          <circle className="hud-choice__outline" cx="12" cy="12" r="10" />
          <circle className="hud-choice__fill" cx="12" cy="12" r="5.5" />
          <path className="hud-radio__lock" d={LOCK} />
          <circle className="hud-choice__focus" cx="12" cy="12" r="17.5" />
        </svg>
      }
    />
  );
}
