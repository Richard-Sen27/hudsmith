"use client";

import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";
import { cx } from "../internal/cx.js";
import { hasContent } from "./Field.js";
import { IconButton } from "./IconButton.js";
import { Plate, type PlateEdge } from "./Plate.js";
import type { ControlTone } from "./tone.js";

export interface DialogProps extends Omit<ComponentPropsWithRef<"dialog">, "title"> {
  /**
   * Controls the dialog. Leave it out to call `showModal()` and `close()` on the ref instead. Keep
   * the dialog mounted while it is closed: unmounting it skips the closing animation.
   */
  open?: boolean;
  /** Runs when the user closes the dialog: Escape, the close button or a `method="dialog"` form. */
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** Actions below the content, usually buttons. */
  footer?: ReactNode;
  tone?: ControlTone;
  closeLabel?: string;
}

const CUTS = { tl: 22, tr: 8, br: 30, bl: 8 };
const EDGES: PlateEdge[] = [
  ["top", 0.36, 0.7],
  ["right", 0.12, 0.42],
  ["bottom", 0.1, 0.38],
  ["left", 0.5, 0.86],
];

/** A modal dialog. The browser traps focus and returns it to the opener on close. */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  footer,
  tone,
  closeLabel = "Close",
  className,
  children,
  onCancel,
  onClose,
  ref,
  ...props
}: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => dialog.current as HTMLDialogElement);
  const id = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element || open === undefined || open === element.open) return;
    if (open) element.showModal();
    else element.close();
  }, [open]);

  return (
    <dialog
      aria-labelledby={`${id}-title`}
      aria-describedby={hasContent(description) ? `${id}-description` : undefined}
      {...props}
      ref={dialog}
      className={cx("hud-dialog", className)}
      data-tone={tone}
      onCancel={(event) => {
        onCancel?.(event);
        // Cancelling a file input inside the dialog bubbles up to here.
        if (event.target !== event.currentTarget || event.defaultPrevented) return;
        if (open === undefined) return;
        // The owner decides, and closes it through `open`.
        event.preventDefault();
        onOpenChange?.(false);
      }}
      onClose={(event) => {
        onClose?.(event);
        if (event.target === event.currentTarget && open !== false) onOpenChange?.(false);
      }}
    >
      <Plate cuts={CUTS} edges={EDGES} corners={["tl", "br"]} double />
      <div className="hud-dialog__header">
        <h2 className="hud-dialog__title" id={`${id}-title`}>
          {title}
        </h2>
        <span className="hud-dialog__hatch" aria-hidden="true" />
      </div>
      <div className="hud-dialog__body">
        {hasContent(description) && (
          <p className="hud-dialog__description" id={`${id}-description`}>
            {description}
          </p>
        )}
        {children}
      </div>
      {hasContent(footer) && <div className="hud-dialog__footer">{footer}</div>}
      {/* Last in the document, so the dialog opens with focus on its content. */}
      <IconButton
        variant="ghost"
        size="sm"
        className="hud-dialog__close"
        aria-label={closeLabel}
        onClick={() => {
          if (open === undefined) dialog.current?.close();
          else onOpenChange?.(false);
        }}
      >
        <CloseIcon />
      </IconButton>
    </dialog>
  );
}

export function CloseIcon() {
  return (
    <svg className="hud-close-icon" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2 2 10 10M10 2 2 10" />
    </svg>
  );
}
