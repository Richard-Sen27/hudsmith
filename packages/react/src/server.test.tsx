// @vitest-environment node
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { Frame } from "./index.js";

it("renders on the server, where there is no DOM to measure", () => {
  expect(typeof document).toBe("undefined");
  expect(renderToString(<Frame>content</Frame>)).toContain("content");
});
