"use client";

import { cx } from "../internal/cx.js";
import { Button, type ButtonProps } from "./Button.js";

type AccessibleName =
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-label"?: undefined; "aria-labelledby": string };

/** The icon goes in `children`. It has no text, so a name is required. */
export type IconButtonProps = Omit<ButtonProps, "aria-label" | "aria-labelledby"> & AccessibleName;

export function IconButton({ className, ...props }: IconButtonProps) {
  return <Button {...props} className={cx("hud-icon-button", className)} />;
}
