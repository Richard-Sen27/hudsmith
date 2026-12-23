// @vitest-environment node
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { CapsuleBar, Equalizer, Readout, RingGauge, SegmentBar, Waveform } from "./index.js";

it("renders on the server", () => {
  const html = renderToString(
    <>
      <SegmentBar label="a" value={1} />
      <CapsuleBar label="b" value={50} />
      <RingGauge label="c" />
      <Equalizer label="d" values={[1, 2]} />
      <Waveform label="e" samples={[0, 1]} />
      <Readout label="f" value={1} />
    </>,
  );
  expect(html).toContain('aria-valuenow="50"');
  expect(html).toContain("<canvas");
  expect(html).not.toContain("NaN");
});
