import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CornerBrackets, Divider, DotGrid, Frame, Hatch, HudScreen, Panel } from "./index.js";

describe("Frame", () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(200);
  });
  afterEach(() => vi.restoreAllMocks());

  it("passes native props, className and ref to the root", () => {
    const ref = vi.fn();
    render(<Frame ref={ref} id="hull" className="own" tone="danger" active data-testid="frame" />);
    const root = screen.getByTestId("frame");
    expect(ref).toHaveBeenCalledWith(root);
    expect(root.id).toBe("hull");
    expect(root.className).toBe("hud-frame own");
    expect(root.dataset).toMatchObject({ tone: "danger", active: "true", variant: "standard" });
  });

  it("hides the whole outline, backdrop included, from assistive technology", () => {
    const { container } = render(<Frame backdrop={<DotGrid />}>Text</Frame>);
    const outline = container.querySelector(".hud-outline");
    expect(outline?.getAttribute("aria-hidden")).toBe("true");
    expect(outline?.querySelector(".hud-dot-grid")).not.toBeNull();
    expect(outline?.textContent).toBe("");
  });

  it("keeps the drawn lines when it becomes active, so they do not draw again", () => {
    const { container, rerender } = render(<Frame>Text</Frame>);
    const line = container.querySelector(".hud-outline__line");
    expect(line?.getAttribute("d")).toMatch(/^M[\d. L-]+Z$/);
    rerender(<Frame active>Text</Frame>);
    expect(container.querySelector(".hud-outline__line")).toBe(line);
  });
});

describe("Panel", () => {
  it("is a group named by a heading of the chosen level", () => {
    render(
      <Panel title="Hull" level={2} code="02" actions={<button>Scan</button>} footer="Sector 7">
        Intact
      </Panel>,
    );
    const heading = screen.getByRole("heading", { level: 2, name: "Hull" });
    const panel = screen.getByRole("group", { name: "Hull" });
    expect(panel.contains(heading)).toBe(true);
    expect(panel.contains(screen.getByRole("button", { name: "Scan" }))).toBe(true);
    expect(panel.textContent).toBe("02HullScanIntactSector 7");
  });

  it("prefers its own label and role", () => {
    render(<Panel title="Hull" role="region" aria-label="Hull status" />);
    expect(screen.getByRole("region", { name: "Hull status" })).toBeDefined();
  });
});

describe("decorations", () => {
  it("names a divider by its label", () => {
    render(<Divider orientation="vertical">Telemetry</Divider>);
    const divider = screen.getByRole("separator", { name: "Telemetry" });
    expect(divider.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("gives every pattern its own id", () => {
    const { container } = render(
      <>
        <Hatch />
        <Hatch />
        <DotGrid />
      </>,
    );
    const ids = Array.from(container.querySelectorAll("pattern"), ({ id }) => id);
    expect(new Set(ids).size).toBe(3);
    container.querySelectorAll("rect").forEach((rect, index) => {
      expect(rect.getAttribute("fill")).toBe(`url(#${ids[index]})`);
    });
  });

  it("brackets only add hidden marks", () => {
    const { container } = render(<CornerBrackets active>Target</CornerBrackets>);
    expect(container.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(4);
    expect(container.textContent).toBe("Target");
  });
});

describe("HudScreen", () => {
  it("reads header, content and footer in order", () => {
    const { container } = render(
      <HudScreen header="Bridge" footer="Heading 042">
        Stars
      </HudScreen>,
    );
    expect(container.textContent).toBe("BridgeStarsHeading 042");
  });
});
