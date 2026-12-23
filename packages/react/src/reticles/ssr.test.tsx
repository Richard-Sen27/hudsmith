// @vitest-environment node
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { Radar, Reactor, Reticle, WireGlobe } from "./index.js";

it("renders on the server", () => {
  const html = renderToString(
    <>
      <Reticle state="locked" />
      <Reactor activity={1} />
      <WireGlobe />
      <Radar label="Contacts" blips={[{ id: 1, angle: 10, distance: 5, label: "Kite" }]} />
    </>,
  );
  expect(html).toContain("Kite");
  expect(html).not.toContain("NaN");
});
