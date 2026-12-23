"use client";

import { cx } from "../internal/cx.js";
import { Dial, type DialProps } from "./Dial.js";
import { Arc, Blade, Crosshair, Dots, Ring, Segments, Ticks } from "./parts.js";
import { Spin } from "./Spin.js";

export type ReticleState = "idle" | "tracking" | "locked";

export interface ReticleProps extends DialProps {
  /** `idle` stands still, `tracking` turns while searching, `locked` closes in on the centre. */
  state?: ReticleState;
}

const QUARTERS = [0, 90, 180, 270];

/** The accessible name is the label with the state; pass `aria-label` to word it yourself. */
export function Reticle({ state = "idle", label, className, children, ...props }: ReticleProps) {
  const speed = state === "tracking" ? 1 : 0;
  return (
    <Dial
      label={label && `${label}, ${state}`}
      {...props}
      className={cx("hud-reticle", className)}
      data-state={state}
    >
      <Ring r={76} />
      <Ticks r={74} count={72} length={2} majorEvery={18} majorLength={5} />
      <Crosshair r={98} gap={62} width={1} />
      {QUARTERS.map((at) => (
        <g key={at} transform={`rotate(${at})`}>
          <path className="hud-reticle__scale" d="M-2 -34H2M-3.5 -42H3.5M-2 -50H2M0 -30V-54" />
        </g>
      ))}

      <g className="hud-reticle__search">
        <Spin speed={7 * speed}>
          {[0, 120, 240].map((at) => (
            <g key={at} transform={`rotate(${at})`}>
              <Blade r={88} width={5} from={8} to={52} chamfer={3} />
              <Blade r={92.5} width={3} from={20} to={34} chamfer={2} />
              <Arc r={86.5} from={58} to={104} width={1} />
              <Segments r={88} width={3} from={88} to={104} count={6} gap={1.2} />
            </g>
          ))}
        </Spin>
        <Spin speed={11 * speed} direction="ccw">
          <Dots r={67} count={9} from={-24} to={24} size={1.8} />
          <Dots r={67} count={9} from={156} to={204} size={1.8} />
          <Arc r={67} from={36} to={144} />
          <Arc r={67} from={216} to={324} />
        </Spin>
      </g>

      <g className="hud-reticle__brackets">
        {QUARTERS.map((at) => (
          <path key={at} transform={`rotate(${at})`} d="M-44 -22V-36L-36 -44H-22" />
        ))}
      </g>
      {QUARTERS.map((at) => (
        <g key={at} transform={`rotate(${at})`}>
          <path className="hud-reticle__pointer" d="M0 -20L-5 -29H5Z" />
        </g>
      ))}
      <circle className="hud-reticle__lock" r={44} />
      <path className="hud-reticle__core" d="M0 -5L5 0L0 5L-5 0Z" />
      {children}
    </Dial>
  );
}
