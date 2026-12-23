// @vitest-environment node
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { CornerBrackets, Divider, DotGrid, Frame, Hatch, HudScreen, Panel } from "./index.js";

it("renders content and a size-independent outline on the server", () => {
  const html = renderToString(<Frame variant="notch">Hull</Frame>);
  expect(html).toContain("Hull");
  expect(html.match(/clip-path:polygon\(/g)).toHaveLength(2);
  expect(html).toContain("calc(100%");
  // The measured lines would be collapsed to nothing here.
  expect(html).not.toContain("<path");
});

it("renders every part on the server", () => {
  const html = renderToString(
    <HudScreen header="Bridge" backdrop={<DotGrid />}>
      <Panel title="Hull">
        <Divider>Status</Divider>
        <Hatch />
        <CornerBrackets>Intact</CornerBrackets>
      </Panel>
    </HudScreen>,
  );
  expect(html).toContain("Intact");
  expect(html).not.toMatch(/NaN|undefined/);
});
