import { useState, type CSSProperties, type ReactNode } from "react";
import {
  Arc,
  Blade,
  Button,
  Crosshair,
  Dial,
  Dots,
  Radar,
  Reactor,
  Reticle,
  Ring,
  Segments,
  Slider,
  Spin,
  Ticks,
  WireGlobe,
  type RadarBlip,
  type ReticleState,
} from "hudsmith";

const grid = (min: number): CSSProperties => ({
  display: "grid",
  gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))`,
  gap: "2rem",
  alignItems: "start",
});

function Item({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure style={{ margin: 0 }}>
      {children}
      <figcaption style={{ marginTop: 12, fontSize: 13, color: "var(--hud-text-dim)" }}>
        {title}
      </figcaption>
    </figure>
  );
}

const contacts: RadarBlip[] = [
  { id: 1, angle: 38, distance: 31, label: "KITE-1" },
  { id: 2, angle: 112, distance: 46, label: "KITE-2", tone: "success" },
  { id: 3, angle: 205, distance: 24, label: "UNKNOWN", tone: "warning" },
  { id: 4, angle: 301, distance: 52, label: "HOSTILE", tone: "danger" },
  { id: 5, angle: 255, distance: 90, label: "RELAY" },
];

const states: ReticleState[] = ["idle", "tracking", "locked"];

export default function ReticlesDemo() {
  const [activity, setActivity] = useState(0.7);
  const [state, setState] = useState<ReticleState>("tracking");
  const [scanning, setScanning] = useState(true);
  const [speed, setSpeed] = useState(12);
  const [blips, setBlips] = useState(contacts);

  return (
    <div style={{ display: "grid", gap: "3.5rem" }}>
      <div style={grid(420)}>
        <Item title={`Reactor, activity ${activity.toFixed(2)}`}>
          <Reactor activity={activity} label="Main reactor" />
          <Slider
            label="Activity"
            min={0}
            max={1}
            step={0.01}
            value={activity}
            onChange={(event) => setActivity(Number(event.target.value))}
            style={{ marginTop: 12 }}
          />
        </Item>
        <Item title="Radar">
          <Radar
            label="Contacts"
            blips={blips}
            range={60}
            unit="km"
            scanning={scanning}
            speed={speed}
          />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            <Button size="sm" onClick={() => setScanning(!scanning)}>
              {scanning ? "Stop" : "Scan"}
            </Button>
            <Button size="sm" onClick={() => setSpeed(speed === 12 ? 30 : 12)}>
              {speed} sweeps/min
            </Button>
            <Button
              size="sm"
              onClick={() =>
                setBlips(blips.map((blip) => ({ ...blip, angle: (blip.angle + 25) % 360 })))
              }
            >
              Move contacts
            </Button>
          </div>
        </Item>
      </div>

      <div style={grid(230)}>
        {states.map((each) => (
          <Item key={each} title={`Reticle, ${each}`}>
            <Reticle state={each} label="Target" />
          </Item>
        ))}
        <Item title="Reticle, switch states">
          <Reticle state={state} tone={state === "locked" ? "danger" : "accent"} label="Target" />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            {states.map((each) => (
              <Button
                size="sm"
                key={each}
                aria-pressed={state === each}
                onClick={() => setState(each)}
              >
                {each}
              </Button>
            ))}
          </div>
        </Item>
      </div>

      <div style={grid(230)}>
        <Item title="Reactor, activity 0">
          <Reactor activity={0} />
        </Item>
        <Item title="Reactor, 1, danger">
          <Reactor activity={1} tone="danger" />
        </Item>
        <Item title="Reactor with a globe as its core">
          <Reactor activity={0.5} tone="success">
            <WireGlobe size={50} x={-25} y={-25} speed={6} />
          </Reactor>
        </Item>
        <Item title="WireGlobe">
          <WireGlobe speed={4} label="Planet" />
        </Item>
      </div>

      <div style={grid(230)}>
        <Item title="Composed: observatory">
          <Dial>
            <Arc r={97} from={215} to={325} width={1.2} />
            <Dots r={97} from={215} to={325} count={2} size={5} />
            <Arc r={97} from={35} to={145} width={1.2} />
            <Dots r={97} from={35} to={145} count={2} size={5} />
            <Dots r={86} count={17} from={228} to={312} size={2.6} />
            <Dots r={86} count={17} from={48} to={132} size={2.6} />
            <Ring r={76} width={1.4} />
            <Blade r={77} width={4} from={70} to={110} chamfer={3} glow />
            <Blade r={77} width={4} from={250} to={290} chamfer={3} glow />
            <Crosshair r={70} gap={44} />
            <Spin speed={3}>
              <Arc r={66} from={20} to={160} />
              <Arc r={66} from={200} to={340} />
            </Spin>
            <text fontSize={18}>47.2</text>
            <text fontSize={7} y={16} opacity={0.75}>
              DEG
            </text>
          </Dial>
        </Item>
        <Item title="Composed: turbine">
          <Dial>
            <Ticks r={98} count={90} length={2} majorEvery={15} majorLength={6} />
            <Spin speed={5}>
              <Arc r={88} from={0} to={290} width={5} glow />
              <Arc r={94} from={120} to={200} width={1.4} />
            </Spin>
            <Spin speed={8} direction="ccw">
              <Arc r={78} from={40} to={200} width={3} opacity={0.6} />
              <Arc r={73} from={90} to={330} width={1.4} />
              <Spin speed={20} direction="ccw">
                <Blade r={58} width={10} from={0} to={70} outline />
                <Blade r={58} width={10} from={180} to={250} outline />
              </Spin>
            </Spin>
            <Ring r={46} width={4} tone="accent" />
            <Ring r={40} />
            <Crosshair r={40} gap={16} />
            <Ring r={16} width={2} tone="accent" />
            <Dots r={0} count={1} size={8} />
          </Dial>
        </Item>
        <Item title="Composed: load, 23 of 36 segments lit">
          <Dial label="Load, 23 of 36">
            <Segments r={88} width={12} count={36} gap={3} lit={23} glow />
            <Ring r={78} />
            <Ticks r={74} count={72} length={3} majorEvery={6} />
            <Blade r={98} width={3} from={-20} to={20} tone="warning" />
            <text fontSize={34}>64</text>
          </Dial>
        </Item>
        <Item title="Small sizes">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
            <Reactor size={96} activity={0.8} />
            <Reticle size={72} state="tracking" />
            <WireGlobe size={48} />
            <Radar size={96} label="Mini radar" blips={contacts} range={60} />
            <Reticle size={40} state="locked" tone="warning" />
          </div>
        </Item>
      </div>
    </div>
  );
}
