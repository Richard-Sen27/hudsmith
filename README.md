# hudsmith

A sci-fi HUD UI library.

## Usage

React 19 or newer.

```sh
pnpm add hudsmith
```

```tsx
import { Panel, RingGauge } from "hudsmith";
import "hudsmith/styles.css";

export function Status() {
  return (
    <Panel title="Life support" code="01">
      <RingGauge label="Oxygen" value={85} />
    </Panel>
  );
}
```

The stylesheet already contains the design tokens. No Tailwind or other setup is needed.

## Components

- **Frames:** `Frame`, `Panel`, `HudScreen`, `CornerBrackets`, `Divider`, `Hatch`, `DotGrid`
- **Gauges:** `SegmentBar`, `CapsuleBar`, `RingGauge`, `Equalizer`, `Waveform`, `Readout`. Bars and
  rings without a `value` show an indeterminate state.
- **Reticles:** `Reticle`, `Radar`, `Reactor`, `WireGlobe`, and the parts to build your own: `Dial`,
  `Ring`, `Arc`, `Ticks`, `Segments`, `Blade`, `Dots`, `Crosshair`, `Spin`
- **Controls:** `Button`, `IconButton`, `TextField`, `TextArea`, `Select`, `Checkbox`, `Radio` in
  `RadioGroup`, `Switch`, `Slider`, `Tabs`, `Dialog`, `Tooltip`, `Badge`, `Alert`

Most take a `tone` of `accent`, `warning`, `danger` or `success`. Motion stands for activity or
change, and stops when the user prefers reduced motion.

## Browser support

Developed and tested in current Chrome. Safari and Firefox are not tested yet. The styles use CSS
nesting, `:has()`, `color-mix()` and container queries.

## Theming

Override `--hud-*` variables on any element to re-theme everything inside it:

```css
.alert {
  --hud-accent: var(--hud-danger);
}
```

- `--hud-line`, `--hud-fill` and `--hud-text-dim` follow `--hud-accent` and `--hud-text`. To set one
  yourself for a whole subtree, set `--hud-line-override`, `--hud-fill-override` or
  `--hud-text-dim-override`.
- With reduced motion, the `--hud-duration*` variables are zero. If you override one, do it inside
  `@media (prefers-reduced-motion: no-preference)`.

## Layout

- `packages/core` (`@hudsmith/core`): framework-neutral SVG path geometry and CSS design tokens.
  Internal: it is built into `hudsmith` and not published
- `packages/react` (`hudsmith`): React components, styled with plain CSS
- `apps/playground`: React app showing every component group

## Commands

```sh
pnpm install
pnpm dev          # playground with hot reload from the packages' source
pnpm build        # every package, then the playground against the built packages
pnpm test
pnpm typecheck
pnpm lint
pnpm format       # or format:check
```

Add `?demo=frames` (or `gauges`, `reticles`, `controls`) to the playground URL to show one group.

## Working across packages

In the workspace, the `@hudsmith/source` export condition points at a package's `src`. The dev
server, tests and typechecker enable it; production builds do not, so they use `dist`. A new package
should declare the same condition in `exports` and leave it out of `publishConfig.exports`, which
pnpm swaps in when packing.

## License

[MIT with the Commons Clause](LICENSE): free to use, also in commercial products, and to modify and
share. You may not sell hudsmith itself, or a product or service whose value comes substantially from
it.
