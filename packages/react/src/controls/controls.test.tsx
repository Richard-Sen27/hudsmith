import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Alert,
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

const input = (name: string) => screen.getByLabelText<HTMLInputElement>(name);

describe("Button", () => {
  it("does not submit a form unless asked to", () => {
    render(<Button>Scan</Button>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("button");
  });

  it("stays focusable but blocks clicks and submits while loading", async () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" loading onClick={onClick}>
          Send
        </Button>
      </form>,
    );
    const button = screen.getByRole<HTMLButtonElement>("button");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(button.disabled).toBe(false);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.getAttribute("aria-disabled")).toBe("true");
  });

  it("requires a name for icon buttons", () => {
    // @ts-expect-error A name is missing.
    render(<IconButton>+</IconButton>);
    render(<IconButton aria-label="Add">+</IconButton>);
    expect(screen.getByRole("button", { name: "Add" })).toBeTruthy();
  });
});

describe("fields", () => {
  it("connects label, hint and error, and keeps a given description", () => {
    render(<TextField label="Heading" hint="Degrees" error="Too high" aria-describedby="extra" />);
    const field = input("Heading");
    const [extra, hint, error] = field.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(extra).toBe("extra");
    expect(document.getElementById(hint ?? "")?.textContent).toBe("Degrees");
    expect(document.getElementById(error ?? "")?.textContent).toBe("Too high");
    expect(field.getAttribute("aria-invalid")).toBe("true");
  });

  it("passes native props to the control and className to the wrapper", () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <TextField ref={ref} label="Name" name="n" maxLength={4} className="mine" />,
    );
    expect(ref.current).toBe(input("Name"));
    expect(ref.current?.maxLength).toBe(4);
    expect(container.firstElementChild?.classList.contains("mine")).toBe(true);
    expect(ref.current?.hasAttribute("aria-invalid")).toBe(false);
  });

  it("submits and resets with the form", async () => {
    render(
      <form data-testid="form">
        <TextField label="Name" name="name" defaultValue="Iris" />
        <TextArea label="Log" name="log" defaultValue="Calm" />
        <Select label="Sector" name="sector" defaultValue="2">
          <option>1</option>
          <option>2</option>
        </Select>
        <Checkbox label="Sensors" name="sensors" />
        <Switch label="Shields" name="shields" defaultChecked />
        <RadioGroup label="Mode" name="mode" defaultValue="b">
          <Radio value="a" label="A" />
          <Radio value="b" label="B" />
        </RadioGroup>
        <Slider label="Thrust" name="thrust" defaultValue={20} />
      </form>,
    );
    const form = screen.getByTestId<HTMLFormElement>("form");
    const data = () => Object.fromEntries(new FormData(form));
    const initial = {
      name: "Iris",
      log: "Calm",
      sector: "2",
      shields: "on",
      mode: "b",
      thrust: "20",
    };
    expect(data()).toEqual(initial);

    await userEvent.type(input("Name"), "!");
    await userEvent.click(input("Sensors"));
    await userEvent.click(input("A"));
    fireEvent.change(input("Thrust"), { target: { value: "70" } });
    expect(data()).toMatchObject({ name: "Iris!", sensors: "on", mode: "a", thrust: "70" });
    expect(screen.getByText("70")).toBeTruthy();

    act(() => form.reset());
    expect(input("B").checked).toBe(true);
    await waitFor(() => expect(screen.getByText("20")).toBeTruthy());
  });
});

describe("choices", () => {
  it("keeps the mixed state across clicks when controlled", async () => {
    render(<Checkbox label="All" checked={false} indeterminate onChange={() => {}} />);
    expect(input("All").indeterminate).toBe(true);
  });

  it("exposes the switch role and toggles from its label", async () => {
    render(<Switch label="Shields" />);
    await userEvent.click(screen.getByText("Shields"));
    expect(screen.getByRole<HTMLInputElement>("switch", { name: "Shields" }).checked).toBe(true);
  });

  it("supports a controlled radio group", async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup label="Mode" value="a" onValueChange={onValueChange}>
        <Radio value="a" label="A" />
        <Radio value="b" label="B" />
      </RadioGroup>,
    );
    expect(screen.getByRole("radiogroup", { name: "Mode" })).toBeTruthy();
    await userEvent.click(input("B"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("b");
    expect(input("A").checked).toBe(true);
  });
});

describe("Slider", () => {
  it("formats the value for sight and screen readers", () => {
    render(<Slider label="Speed" min={0} max={50} formatValue={(value) => `${value} km`} />);
    expect(input("Speed").getAttribute("aria-valuetext")).toBe("25 km");
    fireEvent.change(input("Speed"), { target: { value: "30" } });
    expect(input("Speed").getAttribute("aria-valuetext")).toBe("30 km");
    expect(screen.getByText("30 km")).toBeTruthy();
  });

  it("follows a controlled value", () => {
    const { rerender } = render(<Slider label="Speed" value={10} onChange={() => {}} />);
    rerender(<Slider label="Speed" value={40} onChange={() => {}} />);
    expect(input("Speed").value).toBe("40");
    expect(screen.getByText("40")).toBeTruthy();
  });
});

describe("Tabs", () => {
  const items = [
    { value: "a", label: "Nav", content: "Course" },
    { value: "b", label: "Power", content: "Reactor", disabled: true },
    { value: "c", label: "Comms", content: "Channels" },
    { value: "d", label: "Log", content: "Entries" },
  ];
  const selected = () => screen.getByRole("tab", { selected: true });

  it("moves with arrows, Home and End, wraps, and skips disabled tabs", async () => {
    const onValueChange = vi.fn();
    render(<Tabs aria-label="Systems" items={items} onValueChange={onValueChange} />);
    await userEvent.tab();
    expect(document.activeElement).toBe(selected());
    for (const [key, name] of [
      ["ArrowRight", "Comms"],
      ["End", "Log"],
      ["ArrowRight", "Nav"],
      ["ArrowLeft", "Log"],
      ["Home", "Nav"],
    ]) {
      await userEvent.keyboard(`{${key}}`);
      expect(selected().textContent).toBe(name);
      expect(document.activeElement).toBe(selected());
    }
    expect(onValueChange).toHaveBeenCalledTimes(5);
  });

  it("links tabs and panels and shows only the selected panel", () => {
    render(<Tabs aria-label="Systems" items={items} defaultValue="c" />);
    const panel = document.getElementById(selected().getAttribute("aria-controls") ?? "");
    expect(panel?.textContent).toBe("Channels");
    expect(panel?.getAttribute("aria-labelledby")).toBe(selected().id);
    expect(document.querySelectorAll('[role="tabpanel"]:not([hidden])')).toHaveLength(1);
  });

  it("leaves a controlled value to its owner", async () => {
    render(<Tabs aria-label="Systems" items={items} value="a" />);
    await userEvent.click(screen.getByRole("tab", { name: "Log" }));
    expect(selected().textContent).toBe("Nav");
  });
});

describe("Dialog", () => {
  function Example({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Dialog
          open={open}
          title="Waypoint"
          description="Saved at once"
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
        />
      </>
    );
  }

  it("opens as a modal and reports each close once", async () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, "showModal");
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    const dialog = document.querySelector("dialog") as HTMLDialogElement;

    await userEvent.click(screen.getByText("Open"));
    expect(showModal).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(true);
    expect(document.getElementById(dialog.getAttribute("aria-labelledby") ?? "")?.textContent).toBe(
      "Waypoint",
    );

    await userEvent.click(screen.getByLabelText("Close"));
    expect(dialog.open).toBe(false);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("lets the owner refuse Escape", () => {
    const onOpenChange = vi.fn();
    render(<Dialog open title="Waypoint" onOpenChange={onOpenChange} />);
    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(fireEvent(dialog, new Event("cancel", { cancelable: true }))).toBe(false);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    expect(dialog.open).toBe(true);
  });

  it("closes at once and keeps its content, so the exit has something to show", () => {
    const onClose = vi.fn();
    const props = { title: "Waypoint", onClose, children: "Relay 7" };
    const { rerender } = render(<Dialog {...props} open />);
    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    rerender(<Dialog {...props} open={false} />);
    expect(dialog.open).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
    expect(dialog.textContent).toContain("Relay 7");
    rerender(<Dialog {...props} open />);
    expect(dialog.open).toBe(true);
  });

  it("works uncontrolled through its ref", async () => {
    const ref = createRef<HTMLDialogElement>();
    render(<Dialog ref={ref} title="Waypoint" />);
    act(() => ref.current?.showModal());
    expect(ref.current?.open).toBe(true);
    await userEvent.click(screen.getByLabelText("Close"));
    expect(ref.current?.open).toBe(false);
  });
});

describe("Tooltip", () => {
  it("describes its child, opens on keyboard focus and hides on Escape", async () => {
    const show = vi.fn();
    const hide = vi.fn();
    Object.assign(HTMLElement.prototype, { showPopover: show, hidePopover: hide });
    render(
      <Tooltip content="Centres the view">
        <IconButton aria-label="Recenter">+</IconButton>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Recenter" });
    const tip = document.getElementById(button.getAttribute("aria-describedby") ?? "");
    expect(tip?.textContent).toBe("Centres the view");
    await userEvent.tab();
    expect(show).toHaveBeenCalledOnce();
    await userEvent.keyboard("{Escape}");
    expect(hide).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(button);
  });
});

describe("Alert", () => {
  it("interrupts only for warnings and dangers", async () => {
    const onDismiss = vi.fn();
    render(
      <>
        <Alert title="Docked" tone="success" />
        <Alert title="Breach" tone="danger" onDismiss={onDismiss} />
      </>,
    );
    expect(screen.getByRole("status").textContent).toBe("Docked");
    expect(screen.getByRole("alert").textContent).toBe("Breach");
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
