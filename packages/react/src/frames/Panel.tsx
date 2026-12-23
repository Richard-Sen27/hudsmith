"use client";

import { useId, type ReactNode } from "react";
import { cx } from "../internal/cx.js";
import { Frame, type FrameProps } from "./Frame.js";
import { Hatch } from "./Hatch.js";

export interface PanelProps extends Omit<FrameProps, "title"> {
  title: ReactNode;
  /** Heading level of the title, to fit the outline of the page. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Short index or code before the title, such as "03". */
  code?: ReactNode;
  /** Controls at the end of the header. */
  actions?: ReactNode;
  footer?: ReactNode;
}

/** A frame with a header, a body and an optional footer, named by its title. */
export function Panel({
  title,
  level = 3,
  code,
  actions,
  footer,
  className,
  children,
  ...props
}: PanelProps) {
  const titleId = useId();
  const Heading = `h${level}` as const;

  return (
    <Frame
      role="group"
      aria-labelledby={props["aria-label"] === undefined ? titleId : undefined}
      {...props}
      className={cx("hud-panel", className)}
    >
      <div className="hud-panel__header">
        {code !== undefined && <span className="hud-panel__code">{code}</span>}
        <Heading id={titleId} className="hud-panel__title">
          {title}
        </Heading>
        <Hatch className="hud-panel__hatch" />
        {actions !== undefined && <div className="hud-panel__actions">{actions}</div>}
      </div>
      <div className="hud-panel__body">{children}</div>
      {footer !== undefined && <div className="hud-panel__footer">{footer}</div>}
    </Frame>
  );
}
