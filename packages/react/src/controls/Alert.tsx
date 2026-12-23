"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "../internal/cx.js";
import { CloseIcon } from "./Dialog.js";
import { hasContent } from "./Field.js";
import { IconButton } from "./IconButton.js";
import { Plate, type PlateEdge } from "./Plate.js";
import type { ControlTone } from "./tone.js";

export interface AlertProps extends Omit<ComponentPropsWithRef<"div">, "title"> {
  title?: ReactNode;
  tone?: ControlTone;
  /** Shows a close button. */
  onDismiss?: () => void;
  dismissLabel?: string;
}

const CUTS = { tl: 14, tr: 0, br: 14, bl: 0 };
const EDGES: PlateEdge[] = [
  ["left", 0.1, 0.9],
  ["top", 0.7, 0.94],
];

// A shape per tone, so that colour is not the only difference.
const ICONS: Record<ControlTone, string> = {
  accent: "M12 2 21 7V17L12 22 3 17V7ZM12 11V17M12 7V8.5",
  success: "M12 2 21 7V17L12 22 3 17V7ZM8 12 11 15 16 9",
  warning: "M12 3 22 20H2ZM12 9.5V14M12 16V17.5",
  danger: "M8 2H16L22 8V16L16 22H8L2 16V8ZM8.5 8.5 15.5 15.5M15.5 8.5 8.5 15.5",
};

/**
 * Warnings and dangers interrupt screen readers, other tones wait. Pass `role` to change that, for
 * example `role="note"` for a message that is part of the page from the start.
 */
export function Alert({
  title,
  tone = "accent",
  onDismiss,
  dismissLabel = "Dismiss",
  className,
  children,
  ...props
}: AlertProps) {
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      {...props}
      className={cx("hud-alert", className)}
      data-tone={tone}
    >
      <Plate cuts={CUTS} edges={EDGES} corners={["br"]} />
      <svg className="hud-alert__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d={ICONS[tone]} />
      </svg>
      <div className="hud-alert__content">
        {hasContent(title) && <div className="hud-alert__title">{title}</div>}
        {hasContent(children) && <div className="hud-alert__text">{children}</div>}
      </div>
      {onDismiss && (
        <IconButton variant="ghost" size="sm" aria-label={dismissLabel} onClick={() => onDismiss()}>
          <CloseIcon />
        </IconButton>
      )}
    </div>
  );
}
