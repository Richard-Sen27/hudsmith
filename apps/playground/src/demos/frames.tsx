import {
  Button,
  CornerBrackets,
  Divider,
  DotGrid,
  Frame,
  Hatch,
  HudScreen,
  Panel,
  type FrameProps,
} from "hudsmith";
import { useState, type CSSProperties } from "react";

const row: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
  gap: "1.5rem",
  alignItems: "stretch",
};
const stack: CSSProperties = { display: "grid", gap: "2.5rem" };
const text: CSSProperties = { margin: 0, lineHeight: 1.5 };

const variants: [NonNullable<FrameProps["variant"]>, string][] = [
  ["standard", "Two large chamfers with solid accents."],
  ["notch", "A step cut out of the bottom right."],
  ["console", "Raised tabs on all edges, for wide boxes."],
  ["rail", "Long side accents, for tall boxes."],
  ["line", "A single quiet line, for nesting."],
];

export default function FramesDemo() {
  const [active, setActive] = useState(false);
  const [run, setRun] = useState(0);
  const [lines, setLines] = useState(1);

  return (
    <div style={stack}>
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <Button size="sm" aria-pressed={active} onClick={() => setActive(!active)}>
          Active
        </Button>
        <Button size="sm" onClick={() => setRun(run + 1)}>
          Replay entrance
        </Button>
        <Button size="sm" onClick={() => setLines((lines % 4) + 1)}>
          Change content height
        </Button>
      </div>

      <div key={run} style={stack}>
        <div style={row}>
          {variants.map(([variant, description]) => (
            <Frame
              key={variant}
              variant={variant}
              active={active}
              backdrop={<DotGrid pitch={32} />}
              style={{ minHeight: 170 }}
            >
              <strong>{variant}</strong>
              {Array.from({ length: lines }, (_, line) => (
                <p key={line} style={text}>
                  {description}
                </p>
              ))}
            </Frame>
          ))}
          <Frame cuts={{ tl: 0, tr: 48, br: 0, bl: 48 }} active style={{ minHeight: 170 }}>
            <strong>own cuts, always active</strong>
            <p style={text}>Any corner can be overridden.</p>
          </Frame>
        </div>

        <div style={row}>
          <Panel
            title="Life support"
            code="01"
            level={3}
            active={active}
            actions={<Button size="sm">Vent</Button>}
            footer="Updated 12:04:31"
          >
            <p style={text}>Oxygen and pressure are inside their limits on all four decks.</p>
          </Panel>
          <Panel title="Hull" code="02" variant="notch" tone="warning" footer="Sector 7-G">
            <p style={text}>Microfractures on the port side. Inspect before the next burn.</p>
          </Panel>
          <Panel title="Reactor" code="03" variant="console" tone="danger" active={active}>
            <p style={text}>Coolant flow has stopped.</p>
          </Panel>
        </div>

        <div style={row}>
          <CornerBrackets active={active}>
            <p style={{ ...text, padding: "1.5rem" }}>Corner brackets close in when active.</p>
          </CornerBrackets>
          <CornerBrackets tone="success" active>
            <p style={{ ...text, padding: "1.5rem" }}>Target locked.</p>
          </CornerBrackets>
          <div style={{ display: "flex", gap: "1rem", minHeight: 110 }}>
            <Frame variant="line" style={{ flex: 1 }}>
              Port
            </Frame>
            <Divider orientation="vertical" />
            <Frame variant="line" tone="success" style={{ flex: 1 }}>
              Starboard
            </Frame>
          </div>
        </div>

        <div style={{ display: "grid", gap: "1.25rem" }}>
          <Divider />
          <Divider>Telemetry</Divider>
          <Divider tone="danger">Emergency</Divider>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center" }}>
            <Hatch style={{ width: 160 }} />
            <Hatch pitch={14} tone="warning" style={{ width: 120, height: 42 }} />
            <DotGrid pitch={8} style={{ width: 64, height: 32, opacity: 1 }} />
          </div>
        </div>

        <HudScreen
          header="Bridge"
          footer="Heading 042"
          active={active}
          backdrop={<DotGrid pitch={40} />}
          style={{ minHeight: 560 }}
        >
          <div style={{ ...row, height: "100%", alignContent: "space-between" }}>
            <Panel title="Navigation" code="A1" variant="console">
              <p style={text}>Course locked for Titan. Arrival in 6 hours.</p>
            </Panel>
            <Panel title="Comms" code="A2" variant="notch" footer="Channel 4">
              <p style={text}>Two messages are waiting.</p>
            </Panel>
          </div>
        </HudScreen>

        <HudScreen variant="visor" header="Visor" footer="Suit 88%" style={{ minHeight: 480 }}>
          <div style={{ display: "grid", placeItems: "center", height: "100%" }}>
            <CornerBrackets>
              <p style={{ ...text, padding: "2rem" }}>Nothing in range</p>
            </CornerBrackets>
          </div>
        </HudScreen>
      </div>
    </div>
  );
}
