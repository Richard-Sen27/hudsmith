"use client";

import { useImperativeHandle, useRef, type ComponentProps } from "react";
import { cx } from "../internal/cx.js";
import { useTurning } from "./useTurning.js";

export interface SpinProps extends Omit<ComponentProps<"g">, "direction" | "speed"> {
  /** Turns per minute. 0 stands still. Changes ease in from the current angle. */
  speed?: number;
  direction?: "cw" | "ccw";
}

/** Turns its children around the centre of the dial. Can be nested. */
export function Spin({ speed = 1, direction = "cw", className, ref, ...props }: SpinProps) {
  const own = useRef<SVGGElement>(null);
  useImperativeHandle(ref, () => own.current as SVGGElement);
  useTurning(own, direction === "cw" ? speed : -speed, { prefix: "hud-spin" });
  return <g {...props} ref={own} className={cx("hud-dial__spin", className)} />;
}
