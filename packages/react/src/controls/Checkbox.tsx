"use client";

import { chamferPath } from "@hudsmith/core";
import { useEffect, useImperativeHandle, useRef } from "react";
import { cx } from "../internal/cx.js";
import { Choice, type ChoiceProps } from "./Choice.js";

export interface CheckboxProps extends ChoiceProps {
  /** Shows the mixed state, for a parent of partly checked items. */
  indeterminate?: boolean;
}

const CUTS = { tl: 6, br: 6 };
const BOX = chamferPath(24, 24, CUTS, 1);
const FILL = chamferPath(24, 24, CUTS, 4.5);
const FOCUS = chamferPath(24, 24, CUTS, -5);

export function Checkbox({ indeterminate = false, className, ref, ...props }: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);
  // No dependencies: the browser clears this property on every click.
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  });

  return (
    <Choice
      {...props}
      ref={input}
      type="checkbox"
      className={cx("hud-checkbox", className)}
      mark={
        <svg className="hud-choice__mark" viewBox="0 0 24 24" aria-hidden="true">
          <path className="hud-choice__outline" d={BOX} />
          <path className="hud-choice__fill" d={FILL} />
          <path className="hud-checkbox__tick" d="M7.5 12.2 10.8 15.5 16.5 8.8" pathLength={1} />
          <path className="hud-checkbox__dash" d="M7.5 12H16.5" />
          <path className="hud-checkbox__lock" data-corner="tr" d="M16 -1.5H25.5V8" />
          <path className="hud-checkbox__lock" data-corner="bl" d="M8 25.5H-1.5V16" />
          <path className="hud-choice__focus" d={FOCUS} />
        </svg>
      }
    />
  );
}
