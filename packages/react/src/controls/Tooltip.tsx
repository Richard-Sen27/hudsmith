"use client";

import { clamp } from "@hudsmith/core";
import {
  cloneElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from "react";
import { cx } from "../internal/cx.js";
import { Plate } from "./Plate.js";

export interface TooltipProps extends Omit<ComponentPropsWithRef<"span">, "content" | "children"> {
  /** Short text without controls. It describes the child; the child still needs its own name. */
  content: ReactNode;
  /** Preferred side. It flips if there is no room. */
  placement?: "top" | "bottom";
  /** One focusable element that accepts `aria-describedby`. */
  children: ReactElement<{ "aria-describedby"?: string }>;
}

const CUTS = { tl: 7, tr: 0, br: 7, bl: 0 };
const GAP = 10;
const MARGIN = 8;
const OPEN_DELAY = 350;
// Long enough to move the pointer across the gap onto the tooltip.
const CLOSE_DELAY = 120;

/** Shows on hover and keyboard focus. Escape hides it. */
export function Tooltip({
  content,
  placement = "top",
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onFocus,
  onBlur,
  ...props
}: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const bubble = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const change = (next: boolean, delay = 0) => {
    clearTimeout(timer.current);
    if (delay) timer.current = setTimeout(() => setOpen(next), delay);
    else setOpen(next);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const tip = bubble.current;
    const anchor = tip?.parentElement;
    if (!open || !tip || !anchor) return;

    const place = () => {
      const box = anchor.getBoundingClientRect();
      const above = box.top - tip.offsetHeight - GAP;
      const below = box.bottom + GAP;
      const fitsBelow = below + tip.offsetHeight <= window.innerHeight - MARGIN;
      const side =
        placement === "top"
          ? above >= MARGIN || !fitsBelow
            ? "top"
            : "bottom"
          : fitsBelow || above < MARGIN
            ? "bottom"
            : "top";
      const left = box.left + (box.width - tip.offsetWidth) / 2;
      const maxLeft = Math.max(MARGIN, window.innerWidth - tip.offsetWidth - MARGIN);
      tip.dataset.side = side;
      tip.style.top = `${side === "top" ? above : below}px`;
      tip.style.left = `${clamp(left, MARGIN, maxLeft)}px`;
    };
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Escape hides only the tooltip, not a dialog around it.
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    };

    // The top layer keeps it clear of overflow and clipping in any ancestor.
    tip.showPopover();
    place();
    window.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      tip.hidePopover();
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open, placement]);

  return (
    <span
      {...props}
      className={cx("hud-tooltip", className)}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== "touch") change(true, OPEN_DELAY);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        change(false, CLOSE_DELAY);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        change(false);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (event.target.matches(":focus-visible")) change(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        change(false);
      }}
    >
      {cloneElement(children, {
        "aria-describedby": cx(children.props["aria-describedby"], id),
      })}
      <span ref={bubble} id={id} role="tooltip" popover="manual" className="hud-tooltip__bubble">
        <Plate cuts={CUTS} />
        {content}
      </span>
    </span>
  );
}
