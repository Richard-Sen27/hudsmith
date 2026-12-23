import { act, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { litCells } from "./gauge.js";
import { CapsuleBar, Equalizer, Readout, RingGauge, SegmentBar, Waveform } from "./index.js";

describe.each([
  ["SegmentBar", SegmentBar, "meter"],
  ["RingGauge", RingGauge, "meter"],
  ["CapsuleBar", CapsuleBar, "progressbar"],
] as const)("%s", (_name, Gauge, role) => {
  it("announces its name, range and formatted value", () => {
    render(<Gauge label="Fuel" value={30} min={20} max={40} />);
    const gauge = screen.getByRole(role, { name: "Fuel" });
    expect(gauge.getAttribute("aria-valuemin")).toBe("20");
    expect(gauge.getAttribute("aria-valuemax")).toBe("40");
    expect(gauge.getAttribute("aria-valuenow")).toBe("30");
    expect(gauge.getAttribute("aria-valuetext")).toBe("50%");
    expect(gauge.textContent).toContain("50%");
  });

  it.each([
    [150, "100", "100%"],
    [-5, "0", "0%"],
    [Infinity, "100", "100%"],
    [-Infinity, "0", "0%"],
    [NaN, "0", "N/A"],
  ])("limits %s to the range", (value, now, text) => {
    const { container } = render(<Gauge label="Fuel" value={value} />);
    const gauge = screen.getByRole(role);
    expect(gauge.getAttribute("aria-valuenow")).toBe(now);
    expect(gauge.getAttribute("aria-valuetext")).toBe(text);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  it("survives an unusable range", () => {
    const { container } = render(<Gauge label="Fuel" value={5} min={10} max={10} />);
    expect(screen.getByRole(role).getAttribute("aria-valuenow")).toBe("10");
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  it("is a progressbar without a value while indeterminate", () => {
    render(<Gauge label="Fuel" role="meter" />);
    const gauge = screen.getByRole("progressbar", { name: "Fuel" });
    expect(gauge.hasAttribute("aria-valuenow")).toBe(false);
    expect(gauge.hasAttribute("aria-valuetext")).toBe(false);
    expect(gauge.dataset.state).toBe("indeterminate");
  });

  it("accepts a role, formatter, tone, ref and native props", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Gauge
        ref={ref}
        label="Fuel"
        value={3}
        max={8}
        role={role === "meter" ? "progressbar" : "meter"}
        format={(value, ratio) => `${value} t (${ratio})`}
        tone="danger"
        id="fuel"
        className="mine"
        style={{ opacity: 0.5 }}
      />,
    );
    const gauge = screen.getByRole(role === "meter" ? "progressbar" : "meter");
    expect(ref.current).toBe(gauge);
    expect(gauge.getAttribute("aria-valuetext")).toBe("3 t (0.375)");
    expect(gauge.dataset.tone).toBe("danger");
    expect(gauge.id).toBe("fuel");
    expect(gauge.classList.contains("mine")).toBe(true);
    expect(gauge.style.opacity).toBe("0.5");
  });
});

it("lights no cell only at the minimum and every cell only at the maximum", () => {
  expect([0, 0.001, 0.5, 0.999, 1].map((ratio) => litCells(ratio, 10))).toEqual([0, 1, 5, 9, 10]);
});

describe("CapsuleBar", () => {
  it("draws every variant and fill with usable geometry", () => {
    for (const variant of ["chamfer", "round", "socket"] as const) {
      for (const fill of ["segments", "solid"] as const) {
        for (const text of ["5%", "a very long formatted value"]) {
          const { container, unmount } = render(
            <CapsuleBar label="Load" value={5} variant={variant} fill={fill} format={() => text} />,
          );
          expect(container.innerHTML).not.toMatch(/NaN|undefined|h-\d+l/);
          unmount();
        }
      }
    }
  });
});

describe("Equalizer", () => {
  it("is one picture without names", () => {
    render(<Equalizer label="Spectrum" values={[1, 2, 3]} />);
    expect(screen.getByRole("img", { name: "Spectrum" })).toBeTruthy();
    expect(screen.queryAllByRole("meter")).toHaveLength(0);
  });

  it("is a group of meters with names", () => {
    render(<Equalizer label="Bands" values={[10, 500, NaN]} names={["Low", "Mid", "High"]} />);
    expect(screen.getByRole("group", { name: "Bands" })).toBeTruthy();
    const texts = ["Low", "Mid", "High"].map((name) =>
      screen.getByRole("meter", { name }).getAttribute("aria-valuetext"),
    );
    expect(texts).toEqual(["10%", "100%", "N/A"]);
  });
});

describe("Readout", () => {
  it("shows label, value and unit", () => {
    render(<Readout label="Drift" value={0.1 + 0.2} unit="deg" />);
    expect(screen.getByRole("term").textContent).toBe("Drift");
    expect(screen.getByRole("definition").textContent).toBe("0.3 deg");
  });

  it.each([null, NaN, Infinity])("shows %s as missing, without a unit", (value) => {
    render(<Readout label="Drift" value={value} unit="deg" />);
    expect(screen.getByRole("definition").textContent).toBe("N/A");
  });
});

describe("Waveform", () => {
  const context = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
  };
  const points: number[] = [];
  class FakePath {
    moveTo(x: number, y: number) {
      points.push(x, y);
    }
    lineTo(x: number, y: number) {
      points.push(x, y);
    }
    closePath() {}
  }

  beforeEach(() => {
    points.length = 0;
    vi.stubGlobal("Path2D", FakePath);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as never);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(100);
    vi.stubGlobal("devicePixelRatio", 2);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    context.clearRect.mockClear();
  });

  it("is a named picture at device resolution", () => {
    const { container } = render(<Waveform label="Voice" samples={[0, 1]} />);
    expect(screen.getByRole("img", { name: "Voice" })).toBeTruthy();
    const canvas = container.querySelector("canvas");
    expect([canvas?.width, canvas?.height]).toEqual([400, 200]);
  });

  it("draws only for new data or a new colour", () => {
    const samples = [0, 1, 0];
    const { container, rerender } = render(<Waveform label="Voice" samples={samples} />);
    const initial = context.clearRect.mock.calls.length;
    rerender(<Waveform label="Voice" samples={samples} className="other" />);
    expect(context.clearRect).toHaveBeenCalledTimes(initial);
    rerender(<Waveform label="Voice" samples={[1, 0, 1]} />);
    expect(context.clearRect).toHaveBeenCalledTimes(initial + 1);
    act(() => {
      container.querySelector("canvas")?.dispatchEvent(new Event("transitionend"));
    });
    expect(context.clearRect).toHaveBeenCalledTimes(initial + 2);
  });

  it.each(["line", "envelope"] as const)("keeps %s inside the plot for any input", (variant) => {
    const many = Array.from({ length: 5000 }, (_, i) => (i % 7 ? Math.sin(i) * 3 : NaN));
    for (const samples of [[], [NaN], [5], [0, Infinity, -9], many]) {
      const { unmount } = render(<Waveform label="Voice" samples={samples} variant={variant} />);
      unmount();
    }
    expect(points.length).toBeGreaterThan(0);
    expect(points.every((value) => value >= 0 && value <= 200)).toBe(true);
  });
});
