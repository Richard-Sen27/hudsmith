"use client";

import { useImperativeHandle, useRef, type ComponentProps, type CSSProperties } from "react";
import { clamp, polar } from "@hudsmith/core";
import { cx } from "../internal/cx.js";
import { Dial } from "./Dial.js";
import { Crosshair, Ring, Ticks } from "./parts.js";
import type { Tone } from "./types.js";
import { useTurning } from "./useTurning.js";

export interface RadarBlip {
  id: string | number;
  /** Bearing in degrees clockwise from the top. */
  angle: number;
  /** Distance from the centre, in the same unit as `range`. */
  distance: number;
  label: string;
  tone?: Tone;
}

export interface RadarProps extends Omit<ComponentProps<"div">, "children"> {
  /** Accessible name. */
  label: string;
  blips: readonly RadarBlip[];
  /** Distance at the outer ring. Blips further away stay on that ring. */
  range?: number;
  /** Unit of `range`, for example "km". */
  unit?: string;
  /** Number of range rings, the outer one included. */
  rings?: number;
  /** Runs the sweep. Without it all blips are shown evenly lit. */
  scanning?: boolean;
  /** Sweeps per minute. */
  speed?: number;
  /** Width and height, in pixels or as a CSS length. Fills its container by default. */
  size?: number | string;
  tone?: Tone;
  /** The text assistive technology reads after a blip's label. English by default. */
  describeBlip?: (blip: RadarBlip) => string;
}

/** Radius of the outer range ring in dial units; bearings are written outside it. */
const EDGE = 84;
const BEARINGS = Array.from({ length: 12 }, (_, i) => i * 30);

export function Radar({
  label,
  blips,
  range = 100,
  unit = "",
  rings = 4,
  scanning = true,
  speed = 12,
  size,
  tone,
  describeBlip,
  className,
  style,
  ref,
  ...props
}: RadarProps) {
  const own = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => own.current as HTMLDivElement);
  // Blips light up by an animation of their own, kept in phase with the sweep.
  useTurning(own, speed, { prefix: "hud-radar", subtree: true, revision: blips });

  const describe =
    describeBlip ??
    (({ angle, distance, tone: status }: RadarBlip) =>
      [
        `bearing ${Math.round(((angle % 360) + 360) % 360)}°`,
        `distance ${distance}${unit && ` ${unit}`}`,
        status !== "accent" && status,
      ]
        .filter(Boolean)
        .join(", "));

  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      ref={own}
      className={cx("hud-radar", className)}
      data-tone={tone}
      data-scanning={scanning}
      style={{ inlineSize: size, ...style }}
    >
      <Dial className="hud-radar__grid">
        <circle className="hud-radar__field" r={EDGE} />
        {Array.from({ length: rings }, (_, i) => {
          const r = (EDGE * (i + 1)) / rings;
          return (
            <g key={i}>
              <Ring r={r} />
              {i < rings - 1 && (
                <text className="hud-radar__distance" x={1.5} y={-r - 1.5}>
                  {Number(((range * (i + 1)) / rings).toFixed(2))}
                </text>
              )}
            </g>
          );
        })}
        <Crosshair r={EDGE} gap={3} />
        <Crosshair r={EDGE} gap={EDGE / rings} transform="rotate(45)" opacity={0.5} />
        <Ticks r={EDGE + 3} count={120} length={3} majorEvery={10} majorLength={6} />
        {BEARINGS.map((at) => {
          const { x, y } = polar(0, 0, 94, at);
          return (
            <text key={at} className="hud-radar__bearing" x={x} y={y}>
              {String(at).padStart(3, "0")}
            </text>
          );
        })}
      </Dial>
      <div className="hud-radar__sweep" aria-hidden="true" />
      {/* The list is the text equivalent. Safari drops list semantics without the explicit role. */}
      <ul className="hud-radar__blips" role="list">
        {blips.map((blip) => {
          const at = polar(0, 0, (clamp(blip.distance / range, 0, 1) * EDGE) / 100, blip.angle);
          const turn = (((blip.angle % 360) + 360) % 360) / 360;
          return (
            <li
              key={blip.id}
              className="hud-radar__blip"
              data-tone={blip.tone}
              data-side={at.x > 0.35 ? "left" : "right"}
              style={
                {
                  "--hud-radar-x": at.x,
                  "--hud-radar-y": at.y,
                  "--hud-radar-turn": Number(turn.toFixed(4)),
                } as CSSProperties
              }
            >
              <span className="hud-radar__mark" aria-hidden="true" />
              <span className="hud-radar__label">{blip.label}</span>
              <span className="hud-radar__detail">, {describe(blip)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
