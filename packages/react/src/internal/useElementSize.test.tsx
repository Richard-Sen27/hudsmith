import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useElementSize } from "./useElementSize.js";

let resize: (width: number, height: number) => void;
const disconnect = vi.fn();

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: (entries: unknown[]) => void) {
        resize = (inlineSize, blockSize) =>
          callback([{ borderBoxSize: [{ inlineSize, blockSize }] }]);
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(100);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  disconnect.mockClear();
});

function Probe() {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>();
  return (
    <div ref={ref} data-testid="probe">
      {width} x {height}
    </div>
  );
}

it("measures on mount, follows resizes and disconnects on unmount", () => {
  const { unmount } = render(<Probe />);
  expect(screen.getByTestId("probe").textContent).toBe("200 x 100");

  act(() => {
    resize(320.5, 90);
  });
  expect(screen.getByTestId("probe").textContent).toBe("320.5 x 90");

  expect(disconnect).not.toHaveBeenCalled();
  unmount();
  expect(disconnect).toHaveBeenCalledOnce();
});
