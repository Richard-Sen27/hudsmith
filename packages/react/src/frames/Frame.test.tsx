import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it } from "vitest";
import { Frame } from "./Frame.js";

it("forwards ref, className and native props to the root element", () => {
  const ref = createRef<HTMLDivElement>();
  render(
    <Frame ref={ref} className="custom" id="status" aria-label="Status">
      All systems nominal
    </Frame>,
  );

  const root = screen.getByLabelText("Status");
  expect(ref.current).toBe(root);
  expect(root.id).toBe("status");
  expect(root.classList.contains("custom")).toBe(true);
  expect(root.textContent).toBe("All systems nominal");
});
