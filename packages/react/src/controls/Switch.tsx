"use client";

import { chamferPath } from "@hudsmith/core";
import { cx } from "../internal/cx.js";
import { Choice, type ChoiceProps } from "./Choice.js";

export type SwitchProps = ChoiceProps;

const CUTS = { tl: 8, br: 8 };
const TRACK = chamferPath(52, 26, CUTS, 1);
const FOCUS = chamferPath(52, 26, CUTS, -5);
const THUMB = chamferPath(20, 18, 5);
const HATCH = [8, 13, 18, 23].map((x) => `M${x} 18 ${x + 6} 8`).join("");

/** An on/off setting that takes effect at once. In a form it submits like a checkbox. */
export function Switch({ className, ...props }: SwitchProps) {
  return (
    <Choice
      {...props}
      type="checkbox"
      role="switch"
      className={cx("hud-switch", className)}
      mark={
        <svg className="hud-choice__mark" viewBox="0 0 52 26" aria-hidden="true">
          <path className="hud-choice__outline" d={TRACK} />
          <path className="hud-switch__hatch" d={HATCH} />
          <path className="hud-switch__lock" d="M53.5 3V15L45.5 23" />
          <g className="hud-switch__thumb">
            <path d={THUMB} />
            <path className="hud-switch__grip" d="M7.5 5V13M12.5 5V13" />
          </g>
          <path className="hud-choice__focus" d={FOCUS} />
        </svg>
      }
    />
  );
}
