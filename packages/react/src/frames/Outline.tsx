"use client";

import type { CSSProperties, ReactNode } from "react";
import { useElementSize } from "../internal/useElementSize.js";
import {
  band,
  inset,
  pathData,
  polygonCss,
  ringCss,
  unitCss,
  unitFor,
  type Point,
  type Shape,
} from "./geometry.js";

/** The decorative layer behind a frame's content. It fills the nearest positioned ancestor. */
export function Outline({ shape, backdrop }: { shape: Shape; backdrop?: ReactNode }) {
  const [ref, { width, height }] = useElementSize<HTMLSpanElement>();
  const { outline, lines = [outline], accents, hairline, room } = shape;
  const unit = unitFor(width, height, room);
  const path = (points: Point[], closed?: boolean) => pathData(points, width, height, unit, closed);
  const unitStyle = { "--hud-unit": unitCss(room) } as CSSProperties;

  return (
    <span ref={ref} className="hud-outline" aria-hidden="true">
      <span className="hud-outline__fill" style={{ ...unitStyle, clipPath: polygonCss(outline) }}>
        {backdrop}
      </span>
      <span
        className="hud-outline__guide"
        style={{ ...unitStyle, clipPath: ringCss(outline, 1) }}
      />
      {width > 0 && height > 0 && (
        <svg className="hud-outline__lines">
          {hairline !== undefined && (
            <path className="hud-outline__hairline" d={path(inset(outline, hairline))} />
          )}
          {lines.map((points, index) => (
            <path
              key={index}
              className="hud-outline__line"
              pathLength={1}
              d={path(points, points === outline)}
            />
          ))}
          {accents.map((accent, index) => (
            <path
              key={index}
              className="hud-outline__accent"
              style={{ "--hud-index": index } as CSSProperties}
              d={path(band(accent))}
            />
          ))}
          <path className="hud-outline__pulse" pathLength={1} d={path(outline)} />
        </svg>
      )}
    </span>
  );
}
