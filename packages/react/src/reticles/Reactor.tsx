"use client";

import { useId, type CSSProperties } from "react";
import { clamp } from "@hudsmith/core";
import { cx } from "../internal/cx.js";
import { Dial, type DialProps } from "./Dial.js";
import { Arc, Blade, Dots, Ring, Segments, Ticks } from "./parts.js";
import { Spin } from "./Spin.js";

export interface ReactorProps extends DialProps {
  /** From 0, dark and still, to 1. Drives the speed, the glow and the ring of segments. */
  activity?: number;
}

/** Radius, width, start and end of the faint pieces in the background. */
const PLATES: readonly (readonly [r: number, width: number, from: number, to: number])[] = [
  [91, 8, 4, 38],
  [93, 12, 38, 54],
  [89, 5, 60, 97],
  [92, 10, 104, 146],
  [90, 6, 146, 170],
  [92, 10, 181, 214],
  [94, 13, 214, 228],
  [89, 5, 234, 280],
  [92, 9, 288, 318],
  [90, 6, 318, 352],
];
const SEGMENTS = 90;

/** With a label it is a meter that reads its activity in percent. Children replace the core. */
export function Reactor({
  activity = 0.5,
  label,
  className,
  style,
  children,
  ...props
}: ReactorProps) {
  const id = useId();
  const level = Number.isFinite(activity) ? clamp(activity, 0, 1) : 0;
  const percent = Math.round(level * 100);
  return (
    <Dial
      label={label}
      {...(label && {
        role: "meter",
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": percent,
        "aria-valuetext": `${percent}%`,
      })}
      {...props}
      className={cx("hud-reactor", className)}
      style={{ "--hud-reactor-activity": level, ...style } as CSSProperties}
    >
      <radialGradient id={id}>
        <stop className="hud-reactor__stop" offset="0" stopOpacity={0.9} />
        <stop className="hud-reactor__stop" offset="0.3" stopOpacity={0.35} />
        <stop className="hud-reactor__stop" offset="0.65" stopOpacity={0.08} />
        <stop className="hud-reactor__stop" offset="1" stopOpacity={0} />
      </radialGradient>
      <circle className="hud-reactor__halo" r={98} fill={`url(#${id})`} />

      <Spin speed={2 * level} direction="ccw" opacity={0.16}>
        {PLATES.map(([r, width, from, to]) => (
          <Blade key={from} r={r} width={width} from={from} to={to} chamfer={2.5} />
        ))}
      </Spin>
      <Ring r={84.5} opacity={0.6} />

      <g className="hud-reactor__lit">
        <Spin speed={3.5 * level}>
          {[0, 180].map((at) => (
            <g key={at} transform={`rotate(${at})`}>
              <Blade r={80} width={6} from={62} to={118} chamfer={4} glow />
              <Blade r={84.5} width={4} from={78} to={106} chamfer={3} />
              <Blade r={79} width={3} from={34} to={59} chamfer={2} />
              <Blade r={82} width={3} from={40} to={50} chamfer={2} />
              <Blade r={79} width={3} from={121} to={143} chamfer={2} />
              <Arc r={78} from={148} to={206} />
            </g>
          ))}
        </Spin>
      </g>

      <Segments r={70} width={5} count={SEGMENTS} gap={1.4} lit={level * SEGMENTS} />
      <Ring r={65.5} />
      {[0, 90, 180, 270].map((at) => (
        <path
          key={at}
          className="hud-reactor__pointer"
          transform={`rotate(${at})`}
          d="M0 -58.5L-3.2 -64.5H3.2Z"
        />
      ))}

      <Spin speed={6 * level} direction="ccw">
        <Blade r={58} width={9} from={12} to={64} outline chamfer={3} />
        <Blade r={58} width={9} from={196} to={238} outline chamfer={3} />
        <Dots r={58} count={14} from={104} to={160} size={1.5} />
        <Dots r={58} count={14} from={284} to={340} size={1.5} />
      </Spin>

      <g className="hud-reactor__lit">
        <Spin speed={10 * level}>
          <Arc r={50} from={0} to={250} width={1.2} />
          <Blade r={50.5} width={5} from={12} to={78} chamfer={3} glow />
          <Blade r={48} width={3} from={86} to={112} chamfer={2} />
          <Blade r={50.5} width={5} from={150} to={196} chamfer={3} glow />
          <Segments r={50} width={4} from={262} to={302} count={9} gap={1.6} />
          <Blade r={51.5} width={3} from={310} to={350} chamfer={2} />
        </Spin>
      </g>
      <Ticks r={45} count={120} length={3.5} width={0.5} />
      <Ring r={40} />

      <g className="hud-reactor__lit">
        <Spin speed={18 * level} direction="ccw">
          {[0, 120, 240].map((at) => (
            <Blade key={at} r={35} width={5} from={at} to={at + 74} chamfer={3} />
          ))}
          <Arc r={30.5} from={20} to={200} width={0.8} />
        </Spin>
      </g>

      {children ?? (
        <>
          <Ring r={26} width={1.6} tone="accent" glow />
          <Ring r={20} />
          <g className="hud-reactor__core">
            <circle r={24} fill={`url(#${id})`} />
            <circle className="hud-reactor__heart" r={7} />
          </g>
          <Segments r={14} width={3} count={6} gap={14} />
        </>
      )}
    </Dial>
  );
}
