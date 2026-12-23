import { render, screen, within } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { bladePath, spread } from "./geometry.js";
import { Blade, Dial, Radar, Reactor, Reticle, Segments, Spin, WireGlobe } from "./index.js";

describe("geometry", () => {
  it("repeats no mark on a full circle and puts one on both ends of a range", () => {
    expect(spread(4, 0, 360)).toEqual([0, 90, 180, 270]);
    expect(spread(3, 270, 90)).toEqual([270, 360, 450]);
  });

  it("draws nothing for an empty or invalid blade", () => {
    expect(bladePath(50, 6, 30, 30)).toBe("");
    expect(bladePath(50, 6, 0, NaN)).toBe("");
    expect(bladePath(50, 6, 0, 360).match(/M/g)).toHaveLength(2);
  });
});

describe("Dial", () => {
  it("is decoration without a name and an image with one", () => {
    const { container } = render(<Dial />);
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    render(<Dial label="Load" />);
    expect(screen.getByRole("img", { name: "Load" }).hasAttribute("aria-hidden")).toBe(false);
  });

  it("splits segments into lit and unlit ones and passes refs through", () => {
    const spin = createRef<SVGGElement>();
    const { container } = render(
      <Dial>
        <Spin ref={spin} speed={3} className="own">
          <Segments r={50} count={10} lit={3} />
          <Blade r={60} from={0} to={40} tone="danger" />
        </Spin>
      </Dial>,
    );
    const pieces = (lit: boolean) =>
      container.querySelector(`[data-lit="${lit}"]`)?.getAttribute("d")?.match(/M/g)?.length;
    expect([pieces(true), pieces(false)]).toEqual([3, 7]);
    expect(spin.current?.classList.contains("own")).toBe(true);
  });
});

describe("Reticle", () => {
  it("names its state", () => {
    const { rerender } = render(<Reticle label="Target" state="tracking" />);
    screen.getByRole("img", { name: "Target, tracking" });
    rerender(<Reticle label="Target" state="locked" />);
    screen.getByRole("img", { name: "Target, locked" });
  });
});

describe("Reactor", () => {
  it("is a meter limited to 0 to 100 percent", () => {
    const { rerender } = render(<Reactor label="Core" activity={0.42} />);
    const meter = screen.getByRole("meter", { name: "Core" });
    expect(meter.getAttribute("aria-valuenow")).toBe("42");
    rerender(<Reactor label="Core" activity={7} />);
    expect(meter.getAttribute("aria-valuenow")).toBe("100");
  });
});

describe("Radar", () => {
  it("lists every blip as text", () => {
    render(
      <Radar
        label="Contacts"
        unit="km"
        blips={[
          { id: 1, angle: -45, distance: 30, label: "Kite", tone: "danger" },
          { id: 2, angle: 90, distance: 500, label: "Relay" },
        ]}
      />,
    );
    const items = within(screen.getByRole("group", { name: "Contacts" })).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "Kite, bearing 315°, distance 30 km, danger",
      "Relay, bearing 90°, distance 500 km",
    ]);
  });
});

it("WireGlobe draws the requested lines", () => {
  const { container } = render(<WireGlobe meridians={8} />);
  expect(container.querySelectorAll(".hud-globe__meridian")).toHaveLength(8);
});
