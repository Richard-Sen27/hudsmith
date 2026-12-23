import {
  Button,
  CapsuleBar,
  Equalizer,
  Readout,
  RingGauge,
  SegmentBar,
  Slider,
  Switch,
  Waveform,
} from "hudsmith";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

const BANDS = ["32", "64", "125", "250", "500", "1k", "2k", "4k", "8k", "16k"];

function grid(min: string): CSSProperties {
  return {
    display: "grid",
    gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}), 1fr))`,
    gap: "2rem 2.5rem",
    alignItems: "end",
  };
}

const row: CSSProperties = { display: "flex", flexWrap: "wrap", gap: "2rem", alignItems: "end" };

/** Deterministic test signal: two beating tones with a slow swell. */
function signal(length: number, phase: number): number[] {
  return Array.from({ length }, (_, i) => {
    const t = i / length;
    const swell = 0.35 + 0.65 * Math.abs(Math.sin(t * 7 + phase * 0.3));
    return swell * (0.62 * Math.sin(t * 58 + phase) + 0.36 * Math.sin(t * 131 - phase * 1.7));
  });
}

export default function GaugesDemo() {
  const [value, setValue] = useState(68);
  const [live, setLive] = useState(false);

  return (
    <div style={{ display: "grid", gap: "3rem" }}>
      <div style={row}>
        <Slider
          label="Value"
          value={value}
          onChange={(event) => setValue(Number(event.target.value))}
          style={{ flex: "0 1 20rem" }}
        />
        <Button onClick={() => setValue(Math.round(Math.random() * 100))}>Random value</Button>
        <Switch
          label="Live signal"
          checked={live}
          onChange={(event) => setLive(event.target.checked)}
        />
      </div>

      <Part title="CapsuleBar">
        <div style={grid("22rem")}>
          <CapsuleBar label="Uplink" value={value} />
          <CapsuleBar label="Transfer" value={value} variant="round" fill="solid" />
          <CapsuleBar label="Core charge" value={value} variant="socket" />
          <CapsuleBar label="Thermal load" value={91} tone="danger" fill="solid" />
          <CapsuleBar label="Reserve" value={27} variant="round" tone="warning" />
          <CapsuleBar label="Shield" value={100} variant="socket" fill="solid" tone="success" />
          <CapsuleBar label="Connecting" />
          <CapsuleBar label="Searching" variant="round" fill="solid" />
          <CapsuleBar label="Syncing" variant="socket" />
        </div>
      </Part>

      <Part title="RingGauge">
        <div style={row}>
          <RingGauge label="Reactor" value={value} />
          <RingGauge
            label="Velocity"
            value={value * 4}
            max={400}
            sweep={270}
            format={(v) => `${v}`}
          />
          <RingGauge label="Hull stress" value={92} tone="danger" />
          <RingGauge label="Scanning" />
          <RingGauge label="Aux" value={35} tone="warning" style={{ inlineSize: "6rem" }} />
          <RingGauge label="Sensor lost" value={NaN} style={{ inlineSize: "6rem" }} />
        </div>
      </Part>

      <Part title="SegmentBar">
        <div style={grid("26rem")}>
          <SegmentBar label="Power" value={value} />
          <SegmentBar label="Oxygen" value={14} tone="danger" />
          <SegmentBar
            label="Fuel"
            value={512}
            max={800}
            segments={40}
            tone="success"
            format={(v) => `${v} kg`}
          />
          <SegmentBar label="Calibrating" />
        </div>
        <div style={row}>
          <SegmentBar label="Left" value={value} orientation="vertical" />
          <SegmentBar label="Right" value={100 - value} orientation="vertical" tone="warning" />
          <SegmentBar label="Prime" orientation="vertical" />
        </div>
      </Part>

      <Part title="Equalizer and Waveform">
        <Signals live={live} />
      </Part>

      <Part title="Readout">
        <div style={row}>
          <Readout label="Altitude" value={12480 + value} unit="m" />
          <Readout
            label="Drift"
            value={-0.4}
            unit="deg"
            tone="warning"
            format={(v) => v.toFixed(2)}
          />
          <Readout label="Pressure" value={101.325} unit="kPa" style={{ fontSize: "1.5rem" }} />
          <Readout label="Beacon" value={null} unit="Hz" tone="danger" />
        </div>
      </Part>
    </div>
  );
}

function Signals({ live }: { live: boolean }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => setPhase((previous) => previous + 0.12), 50);
    return () => clearInterval(timer);
  }, [live]);

  const samples = signal(400, phase);
  const levels = (count: number) =>
    Array.from(
      { length: count },
      (_, i) => 50 + 45 * Math.sin(i * 0.7 + phase) * Math.cos(i * 0.23),
    );

  return (
    <div style={grid("26rem")}>
      <Waveform label="Carrier" samples={samples} />
      <Waveform label="Voice" samples={signal(4000, phase)} variant="envelope" tone="success" />
      <Equalizer label="Spectrum" values={levels(32)} />
      <Equalizer label="Bands (Hz)" values={levels(10)} names={BANDS} />
    </div>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <h3 style={{ margin: 0, fontSize: "0.875rem", fontWeight: 400 }}>{title}</h3>
      {children}
    </div>
  );
}
