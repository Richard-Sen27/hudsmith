"use client";

import { clamp } from "@hudsmith/core";
import { useEffect, useRef, useSyncExternalStore, type ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx.js";
import { useElementSize } from "../internal/useElementSize.js";
import type { GaugeProps } from "./gauge.js";

export interface WaveformProps
  extends Omit<GaugeProps, "format">, Omit<ComponentPropsWithRef<"div">, "children" | "role"> {
  /**
   * Samples from oldest to newest, limited to `min`..`max` (default -1..1). Samples that are not
   * finite leave a gap. Pass a new array for new data: changes inside the same one are not seen.
   */
  samples: ArrayLike<number>;
  /** `line` traces the signal. `envelope` mirrors its peak, with its average power inside. */
  variant?: "line" | "envelope";
}

/** A signal trace on a canvas. It draws when its data, size or colour changes, and only then. */
export function Waveform({
  label,
  samples,
  min = -1,
  max = 1,
  tone,
  variant = "line",
  className,
  ...props
}: WaveformProps) {
  const [plotRef, { width, height }] = useElementSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelRatio = useSyncExternalStore(watchPixelRatio, getPixelRatio, () => 1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || height <= 0) return;
    const redraw = () => {
      draw(canvas, { samples, min, max, variant, width, height, pixelRatio });
    };
    redraw();
    // CSS gives the canvas a very short colour transition, whose end reports any theme change.
    canvas.addEventListener("transitionend", redraw);
    return () => canvas.removeEventListener("transitionend", redraw);
  }, [samples, min, max, variant, width, height, pixelRatio]);

  return (
    <div
      aria-label={label}
      {...props}
      role="img"
      className={cx("hud-waveform", className)}
      data-tone={tone}
      data-variant={variant}
    >
      <span className="hud-waveform__label">{label}</span>
      <div ref={plotRef} className="hud-waveform__plot">
        <canvas ref={canvasRef} className="hud-waveform__canvas" />
      </div>
    </div>
  );
}

function getPixelRatio(): number {
  return window.devicePixelRatio || 1;
}

/** A resolution query matches one ratio only, so each change needs a new query. */
function watchPixelRatio(onChange: () => void): () => void {
  let query: MediaQueryList;
  const watch = () => {
    query = window.matchMedia(`(resolution: ${getPixelRatio()}dppx)`);
    query.addEventListener("change", update);
  };
  const update = () => {
    query.removeEventListener("change", update);
    watch();
    onChange();
  };
  watch();
  return () => query.removeEventListener("change", update);
}

interface Drawing extends Required<Pick<WaveformProps, "samples" | "min" | "max" | "variant">> {
  width: number;
  height: number;
  pixelRatio: number;
}

function draw(canvas: HTMLCanvasElement, drawing: Drawing): void {
  const c = canvas.getContext("2d");
  if (!c) return;
  const { width, height, pixelRatio, variant } = drawing;
  const deviceWidth = Math.round(width * pixelRatio);
  const deviceHeight = Math.round(height * pixelRatio);
  // Assigning a size reallocates the canvas even if it stays the same.
  if (canvas.width !== deviceWidth) canvas.width = deviceWidth;
  if (canvas.height !== deviceHeight) canvas.height = deviceHeight;
  c.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  c.clearRect(0, 0, width, height);

  const { color } = getComputedStyle(canvas);
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineJoin = "round";
  if (variant === "line") drawLine(c, drawing);
  else drawEnvelope(c, drawing);
  c.globalAlpha = 1;
}

/** Position in the range from 0 to 1, or NaN for a sample without a value. */
function normalise(sample: number | undefined, min: number, max: number): number {
  if (sample === undefined || !Number.isFinite(sample) || !(max > min)) return NaN;
  return (clamp(sample, min, max) - min) / (max - min);
}

function drawLine(c: CanvasRenderingContext2D, { samples, min, max, width, height }: Drawing) {
  const pad = 3;
  const last = Math.max(1, samples.length - 1);
  const y = (ratio: number) => pad + (1 - ratio) * (height - 2 * pad);
  const path = new Path2D();
  let pen = false;

  if (samples.length <= width * 2) {
    for (let i = 0; i < samples.length; i++) {
      const ratio = normalise(samples[i], min, max);
      if (Number.isNaN(ratio)) {
        pen = false;
        continue;
      }
      const x = (i / last) * width;
      if (pen) path.lineTo(x, y(ratio));
      else path.moveTo(x, y(ratio));
      pen = true;
    }
  } else {
    // More samples than pixels: the extremes of each column keep every spike visible.
    const columns = Math.floor(width);
    for (let column = 0; column < columns; column++) {
      let low = Infinity;
      let high = -Infinity;
      const end = Math.floor(((column + 1) * samples.length) / columns);
      for (let i = Math.floor((column * samples.length) / columns); i < end; i++) {
        const ratio = normalise(samples[i], min, max);
        if (ratio < low) low = ratio;
        if (ratio > high) high = ratio;
      }
      if (high < low) {
        pen = false;
        continue;
      }
      if (pen) path.lineTo(column, y(low));
      else path.moveTo(column, y(low));
      path.lineTo(column, y(high));
      pen = true;
    }
  }

  // Wide faint strokes under the line cost far less than a canvas shadow.
  for (const [lineWidth, alpha] of [
    [9, 0.08],
    [4.5, 0.18],
    [1.5, 1],
  ] as const) {
    c.lineWidth = lineWidth;
    c.globalAlpha = alpha;
    c.stroke(path);
  }
}

function drawEnvelope(c: CanvasRenderingContext2D, { samples, min, max, width, height }: Drawing) {
  const columns = Math.min(samples.length, Math.max(1, Math.floor(width / 3)));
  if (columns === 0) return;
  const peaks: number[] = [];
  const powers: number[] = [];
  for (let column = 0; column < columns; column++) {
    let peak = 0;
    let sum = 0;
    let count = 0;
    const end = Math.floor(((column + 1) * samples.length) / columns);
    for (let i = Math.floor((column * samples.length) / columns); i < end; i++) {
      const ratio = normalise(samples[i], min, max);
      if (Number.isNaN(ratio)) continue;
      const amplitude = Math.abs(ratio * 2 - 1);
      peak = Math.max(peak, amplitude);
      sum += amplitude ** 2;
      count++;
    }
    peaks.push(peak);
    powers.push(count ? Math.sqrt(sum / count) : 0);
  }

  const middle = height / 2;
  const reach = middle - 3;
  const step = columns > 1 ? width / (columns - 1) : width;
  const mirrored = (levels: number[]) => {
    const path = new Path2D();
    path.moveTo(0, middle);
    levels.forEach((level, i) => path.lineTo(i * step, middle - level * reach));
    for (let i = columns - 1; i >= 0; i--) path.lineTo(i * step, middle + (levels[i] ?? 0) * reach);
    path.closePath();
    return path;
  };
  const outer = mirrored(peaks);
  c.globalAlpha = 0.28;
  c.fill(outer);
  c.globalAlpha = 0.9;
  c.lineWidth = 1;
  c.stroke(outer);
  c.globalAlpha = 0.6;
  c.fill(mirrored(powers));
}
