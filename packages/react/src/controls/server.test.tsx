// @vitest-environment node
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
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
} from "./index.js";

it("renders every control on the server", () => {
  const html = renderToString(
    <>
      <Button loading>Scan</Button>
      <Tooltip content="Help">
        <IconButton aria-label="Recenter">+</IconButton>
      </Tooltip>
      <TextField label="Name" error="Missing" />
      <TextArea label="Log" />
      <Select label="Sector">
        <option>1</option>
      </Select>
      <Checkbox label="Sensors" indeterminate />
      <RadioGroup label="Mode" defaultValue="a">
        <Radio value="a" label="A" />
      </RadioGroup>
      <Switch label="Shields" defaultChecked />
      <Slider label="Thrust" defaultValue={25} />
      <Tabs aria-label="Systems" items={[{ value: "a", label: "Nav", content: "Course" }]} />
      <Dialog open title="Waypoint" />
      <Badge>New</Badge>
      <Alert title="Docked" />
    </>,
  );
  for (const text of ["Scan", "Missing", "Shields", "Course", "Waypoint", "Docked"]) {
    expect(html).toContain(text);
  }
  expect(html).toContain("--_ratio:0.25");
});
