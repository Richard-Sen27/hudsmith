import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Dialog,
  IconButton,
  Radio,
  RadioGroup,
  Select,
  Slider,
  Switch,
  Tabs,
  TextArea,
  TextField,
  Tooltip,
} from "hudsmith";
import { useRef, useState, type CSSProperties } from "react";

const tones = ["accent", "success", "warning", "danger"] as const;
const stack: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: "1.5rem",
  alignContent: "start",
};
const row: CSSProperties = { display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center" };
const columns: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 22rem), 1fr))",
  gap: "3rem",
};

export default function ControlsDemo() {
  const [items, setItems] = useState([true, false]);
  const [open, setOpen] = useState(false);
  const [breach, setBreach] = useState(true);
  const native = useRef<HTMLDialogElement>(null);
  const all = items.every(Boolean);

  return (
    <div style={{ ...stack, gap: "3rem" }}>
      <div style={stack}>
        {(["solid", "outline", "ghost"] as const).map((variant) => (
          <div key={variant} style={row}>
            <Button variant={variant} size="sm">
              Small
            </Button>
            <Button variant={variant}>Engage</Button>
            <Button variant={variant} size="lg">
              Launch probe
            </Button>
            <Button variant={variant} loading>
              Scanning
            </Button>
            <Button variant={variant} disabled>
              Disabled
            </Button>
            <Button variant={variant} tone="danger">
              Abort
            </Button>
            <IconButton variant={variant} aria-label="Recenter">
              <TargetIcon />
            </IconButton>
          </div>
        ))}
      </div>

      <div style={columns}>
        <form style={stack} onSubmit={(event) => event.preventDefault()}>
          <TextField
            label="Call sign"
            placeholder="e.g. Meridian"
            hint="Shown to others."
            required
          />
          <TextField label="Heading" defaultValue="412" error="Enter 0 to 359." />
          <TextField label="Hull ID" defaultValue="HX-2207" disabled />
          <Select label="Sector" defaultValue="26">
            <option value="24">Sector 24</option>
            <option value="26">Sector 26</option>
          </Select>
          <TextArea label="Log entry" rows={3} placeholder="What happened?" />
          <div style={row}>
            <Button type="submit" variant="solid">
              Transmit
            </Button>
            <Button type="reset" variant="ghost">
              Reset
            </Button>
          </div>
        </form>

        <div style={stack}>
          <div>
            <Checkbox
              label="All sensors"
              checked={all}
              indeterminate={!all && items.some(Boolean)}
              onChange={(event) => setItems(items.map(() => event.target.checked))}
            />
            {["Thermal", "Gravimetric"].map((label, index) => (
              <Checkbox
                key={label}
                label={label}
                style={{ marginInlineStart: "2.25rem" }}
                checked={items[index]}
                onChange={(event) =>
                  setItems(items.map((item, i) => (i === index ? event.target.checked : item)))
                }
              />
            ))}
            <Checkbox label="Locked by command" defaultChecked disabled />
          </div>
          <RadioGroup label="Drive mode" defaultValue="cruise">
            <Radio value="drift" label="Drift" />
            <Radio value="cruise" label="Cruise" hint="Balanced fuel use" />
            <Radio value="jump" label="Jump" disabled />
          </RadioGroup>
          <RadioGroup label="Alert level" orientation="horizontal" error="Choose a level.">
            <Radio value="1" label="One" />
            <Radio value="2" label="Two" />
          </RadioGroup>
          <div>
            <Switch label="Shields" hint="Uses 12% of reactor output" defaultChecked />
            <Switch label="Autopilot" />
            <Switch label="Weapons" tone="danger" defaultChecked />
            <Switch label="Cloak" disabled />
          </div>
        </div>
      </div>

      <div style={columns}>
        <div style={stack}>
          <Slider label="Thrust" defaultValue={64} formatValue={(value) => `${value}%`} />
          <Slider label="Range" max={2400} step={100} defaultValue={800} hint="In kilometres" />
          <Slider label="Core temperature" tone="warning" defaultValue={88} />
          <Slider label="Coolant" defaultValue={30} disabled />
        </div>
        <Tabs
          aria-label="Ship systems"
          items={[
            {
              value: "nav",
              label: "Navigation",
              content: <TextField label="Destination" defaultValue="Kepler Station" />,
            },
            { value: "power", label: "Power", content: <Slider label="Reactor" /> },
            { value: "comms", label: "Comms", content: "No open channels." },
            { value: "weapons", label: "Weapons", content: null, disabled: true },
          ]}
        />
      </div>

      <div style={columns}>
        <div style={stack}>
          <Alert role="note" title="Course updated">
            Arrival at Kepler Station in 4 hours.
          </Alert>
          <Alert role="note" tone="success" title="Docking complete" />
          <Alert role="note" tone="warning" title="Fuel below 20%">
            Refuel before the next jump.
          </Alert>
          {breach && (
            <Alert tone="danger" title="Hull breach on deck 4" onDismiss={() => setBreach(false)}>
              Bulkheads 11 to 14 are sealed.
            </Alert>
          )}
        </div>
        <div style={stack}>
          {(["outline", "solid"] as const).map((variant) => (
            <div key={variant} style={row}>
              {tones.map((tone) => (
                <Badge key={tone} tone={tone} variant={variant}>
                  {tone}
                </Badge>
              ))}
            </div>
          ))}
          <div style={row}>
            <Button onClick={() => setOpen(true)}>Edit waypoint</Button>
            <Button tone="danger" onClick={() => native.current?.showModal()}>
              Eject core
            </Button>
            <Tooltip content="Centres the view on your ship">
              <IconButton aria-label="Recenter">
                <TargetIcon />
              </IconButton>
            </Tooltip>
          </div>
        </div>
      </div>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Edit waypoint"
        description="The autopilot gets the new position when you save."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="solid" onClick={() => setOpen(false)}>
              Save
            </Button>
          </>
        }
      >
        <div style={stack}>
          <TextField label="Name" defaultValue="Relay 7" />
          <Slider
            label="Approach speed"
            defaultValue={35}
            formatValue={(value) => `${value} m/s`}
          />
        </div>
      </Dialog>
      <Dialog
        ref={native}
        tone="danger"
        title="Eject the reactor core?"
        description="The ship loses main power at once. This cannot be undone."
        footer={
          <>
            <Button onClick={() => native.current?.close()}>Keep core</Button>
            <Button variant="solid" onClick={() => native.current?.close()}>
              Eject core
            </Button>
          </>
        }
      />
    </div>
  );
}

function TargetIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="8" cy="8" r="4.5" />
      <path d="M8 0V5M8 11V16M0 8H5M11 8H16" />
    </svg>
  );
}
