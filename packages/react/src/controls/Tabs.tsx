"use client";

import {
  useId,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../internal/cx.js";
import { Plate, type PlateEdge } from "./Plate.js";

export interface TabItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "defaultValue" | "aria-label"
> {
  /** Names the tab list. */
  "aria-label": string;
  items: readonly TabItem[];
  value?: string;
  /** Defaults to the first enabled tab. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

const CUTS = { tl: 0, tr: 10, br: 0, bl: 0 };
const EDGES: PlateEdge[] = [["top", 0, 0.6]];

/** Arrow keys select as they move. Inactive panels stay mounted, so their inputs keep their state. */
export function Tabs({
  "aria-label": label,
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  ...props
}: TabsProps) {
  const id = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const current = value ?? uncontrolled;
  const selected =
    items.find((item) => item.value === current) ?? items.find((item) => !item.disabled);

  return (
    <div {...props} className={cx("hud-tabs", className)}>
      <div className="hud-tabs__list" role="tablist" aria-label={label} onKeyDown={moveFocus}>
        {items.map((item, index) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={item === selected}
            tabIndex={item === selected ? 0 : -1}
            disabled={item.disabled}
            className="hud-tabs__tab"
            onClick={() => {
              if (item === selected) return;
              setUncontrolled(item.value);
              onValueChange?.(item.value);
            }}
          >
            <Plate cuts={CUTS} edges={EDGES} />
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, index) => (
        <div
          key={item.value}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          tabIndex={0}
          hidden={item !== selected}
          className="hud-tabs__panel"
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const tabs = [
    ...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
  ];
  const index = tabs.findIndex((tab) => tab === event.target);
  const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
  const target = {
    ArrowRight: index + forward,
    ArrowLeft: index - forward,
    Home: 0,
    End: tabs.length - 1,
  }[event.key];
  if (index < 0 || target === undefined) return;
  event.preventDefault();
  const tab = tabs[(target + tabs.length) % tabs.length];
  tab?.focus();
  tab?.click();
}
