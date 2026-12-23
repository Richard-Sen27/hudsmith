"use client";

import { useImperativeHandle, useRef, type CSSProperties } from "react";
import { cx } from "../internal/cx.js";
import { Dial, type DialProps } from "./Dial.js";
import { useTurning } from "./useTurning.js";

export interface WireGlobeProps extends Omit<DialProps, "speed" | "children"> {
  /** Turns per minute, eastwards. 0 stands still. */
  speed?: number;
  /** Number of lines from pole to pole. */
  meridians?: number;
  /** Number of circles between the poles. */
  parallels?: number;
  /** How far the north pole leans towards the viewer, in degrees. */
  tilt?: number;
}

const R = 96;
const rounded = (value: number) => Number(value.toFixed(3));

/** Lines are one screen stroke wide at any size. Works on its own and inside a `Dial`. */
export function WireGlobe({
  speed = 1,
  meridians = 12,
  parallels = 5,
  tilt = 20,
  className,
  style,
  size,
  ref,
  ...props
}: WireGlobeProps) {
  const own = useRef<SVGSVGElement>(null);
  useImperativeHandle(ref, () => own.current as SVGSVGElement);
  useTurning(own, speed, { prefix: "hud-globe" });

  const lean = (tilt * Math.PI) / 180;
  const sin = Math.sin(lean);
  const cos = Math.cos(lean);
  return (
    <Dial
      {...props}
      ref={own}
      size={size}
      // Inside another svg, browsers take the size from the attributes only.
      width={size}
      height={size}
      className={cx("hud-globe", className)}
      style={
        {
          "--hud-globe-sin": rounded(sin),
          "--hud-globe-cos": rounded(cos),
          ...style,
        } as CSSProperties
      }
    >
      <circle className="hud-globe__outline" r={R} />
      {Array.from({ length: parallels }, (_, i) => {
        const latitude = ((i + 1) / (parallels + 1) - 0.5) * Math.PI;
        const rx = rounded(R * Math.cos(latitude));
        const ry = rounded(R * Math.cos(latitude) * Math.abs(sin));
        const y = rounded(-R * Math.sin(latitude) * cos);
        const half = (sweep: 0 | 1) => `M${-rx} ${y}A${rx} ${ry} 0 0 ${sweep} ${rx} ${y}`;
        const front = sin >= 0 ? 0 : 1;
        return (
          <g key={i}>
            <path className="hud-globe__line" d={half(front ? 0 : 1)} opacity={0.3} />
            <path className="hud-globe__line" d={half(front)} opacity={0.8} />
          </g>
        );
      })}
      {Array.from({ length: meridians }, (_, i) => (
        <path
          key={i}
          className="hud-globe__line hud-globe__meridian"
          d={`M0 ${-R}A${R} ${R} 0 0 1 0 ${R}`}
          style={
            { "--hud-globe-at": `${rounded(((i + 0.5) / meridians) * 360)}deg` } as CSSProperties
          }
        />
      ))}
    </Dial>
  );
}
