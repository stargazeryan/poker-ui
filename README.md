# @stargazeryan/poker-ui

Game-agnostic **React + Tailwind CSS v4** card-table UI. Three table shapes,
seats, cards, and — one subpath over — chips.

- 🃏 **Table types** — `RoundTable`, `SquareTable`, `DealerTable`: shapes and
  arrangements, not games
- 📐 **`CardTable`** — the engine all three are presets of: a surface, a seat
  placement, and slots for rings, per-seat content and an overlay
- 💺 **`Seat`** — a neutral frame with named slots (`header`, `children`, …) and
  turn/winner/dimmed states
- 🎴 **`PlayingCard`** / **`CardBack`** / **`CardRow`** / **`CardSlot`**
- 🧮 **`Counter`** — a labelled amount that counts up
- ⏳ **`TurnTimer`** — a countdown ring, drawn from one number you own
- 🔘 **`Marker`** — a themed disc for a position (a dealer button, a bid marker)
- 🎚️ **`AmountSlider`** — a labelled amount control with quick-set buttons
- 🪙 **`ChipStack`** / **`Chip`** — in `@stargazeryan/poker-ui/wager`
- 📦 **`FitBox`** + **`frames.ts`** — the scaling and the positioning, on their
  own, for a layout that is none of the three

**The split this library is built on:** the components *position and draw*, you
decide *what is true*. Nothing here knows whose turn it is, who won, whether an
amount is big blinds or points — **or which game you are playing**. There is no
`PokerTable` in this package, and there never will be again.

## Install

```bash
npm install @stargazeryan/poker-ui
```

| Requirement | Version |
| --- | --- |
| `react` | >= 18 |
| `react-dom` | >= 18 |
| `tailwindcss` | >= 4 (not optional — without it the components render unstyled) |

## Setup — the one step people miss

This is a **compiled package**: your app's Tailwind build cannot see the class
names inside it, so it has to be told about them.

```css
/* app.css */
@import "tailwindcss";
@import "@stargazeryan/poker-ui/styles.css";

@source "../node_modules/@stargazeryan/poker-ui";
```

Both extra lines are load-bearing:

- `@source` is what makes the utilities the components use exist in your CSS.
  Without it everything renders but unstyled. Fix the path if your
  `node_modules` lives elsewhere.
- the `styles.css` import brings the `@theme` block: the felt, rail, gold,
  card-back and chip tokens every component draws with.

### and if you are not using Tailwind

Then there is nothing to configure. The package ships that same stylesheet already
compiled — utilities, tokens and keyframes in one file:

```tsx
import "@stargazeryan/poker-ui/compiled.css";
```

It deliberately carries **no preflight**, because a reset inside a component
library would rewrite your app's own base styles the moment you imported it.
Tailwind's custom-property initialisation is in there, since its utilities need
it. Use one route or the other, not both.

> `npm run test:consumer` in this repo packs the package, installs it into a
> throwaway app that follows those three lines literally, and asserts the
> utilities, tokens and keyframes all reached the output CSS — from both entry
> points. It also builds a second entry that imports none of that and only
> `compiled.css`, and asserts the same things arrive there.

## Table types, not game tables

Three ways card games arrange people. Pick the one your seating looks like:

| Type | Arrangement | Games it fits |
| --- | --- | --- |
| `RoundTable` | everybody around an ellipse, the middle shared | flop games, draw games, trick-taking |
| `SquareTable` | around a rounded rectangle's perimeter, spaced by arc length | four-player shedding games, anything square-ish |
| `DealerTable` | one frame at the head, the players in a row opposite it | twenty-one, banking games, baccarat, dragon-tiger |

```tsx
import { RoundTable, Seat, CardRow, TABLE_TYPES } from "@stargazeryan/poker-ui";

<RoundTable
  seatCount={6}
  renderSeat={(i, box) => (
    <Seat width={box.width} height={box.height} isActive={activeSeat === i}>
      <CardRow>
        {hands[i].map((card, k) => <PlayingCard key={k} card={card} size="sm" />)}
      </CardRow>
    </Seat>
  )}
/>
```

`TABLE_TYPES` maps `"round" | "square" | "dealer"` to the components, so a client
that lets the player choose a table can do it with a string.

`RoundTable` and `SquareTable` add no props of their own — they are `CardTable`
with the surface and the seat placement already decided, so you never have to
think about ellipses to draw a felt.

## Four games, out of those three types

The docs' **Worked examples** page builds a flop game, a shedding game, a banking
game and twenty-one out of the same two entry points you get. The source is
[`demo/src/examples/games.tsx`](demo/src/examples/games.tsx). Two of them matter:

- **The shedding game declares no `rings`, no `slots` and no `watermark`**, so
  nothing is drawn — no betting line on a game with no betting, no chip anywhere
  in the tree, and the thirteen-card hands are a plain `CardRow` pulled together by an overlap.
- **The twenty-one and banking games use the same table type** (`DealerTable`)
  and draw no surface at all, because that type has none to draw.

That is the whole argument for table types: a shape serves many games, and a game
you have not written yet can use it today.

## Who owns what

| Question | Owner |
| --- | --- |
| Where does seat 3 sit, how big is its frame, where does the middle of the table sit? | `CardTable` — one surface, one placement, computed once and handed to you as `box` |
| Is seat 3 active / winner / out? | **You** — `Seat`'s `isActive` / `isWinner` / `isDimmed` |
| Whose turn is next, blinds, side pots, showdown order? | **You** — `nextSeatIndex()` walks a ring if you want the mechanical part |
| Is there a betting line? | **You** — `rings={[{ id: "line", radius: 0.72 }]}` |
| What goes on it? | **You** — `slots={[{ id: "bet", radius: 0.72, render }]}`, one piece of content per seat |
| What unit is `240`? | **You** — pass `format` to `Counter`; `formatBB(amount, bb)` is the opt-in poker helper in `/wager` |
| What goes inside a seat? | **You** — slots: 0 cards, 13 cards, an avatar, buttons, anything. A seat is a container with two halves that do not know each other: who is sitting there on the left, what they are holding on the right — a hand, a fan, a chip stack, nothing. The examples draw a hidden hand as backs there, beside the name rather than in its way |

### One way to do each thing

A table has exactly **one** prop per slot, and where the table has geometry to
hand over, that prop is a function:

| Slot | The one prop | Not |
| --- | --- | --- |
| seat content | `renderSeat(index, box)` | ~~`seats={[…]}`~~ |
| overlay / decorations | `renderOverlay(geometry)` | ~~`overlay={<X/>}`~~ |
| dealer-table positions | `renderHand(index, box)` | ~~`hands={[…]}`~~ |
| rings, per-seat slot content | `rings`, `slots` | — |

The array-and-node forms were the function forms with less information, a
precedence rule nobody knew, and a second thing to document. `renderSeat` and
`renderHand` hand you `box`, which an array of nodes cannot reach;
`renderOverlay` hands you the layout. `tests/separation.test.ts` fails if any of
the removed spellings grows back.

### Rings and slots

A `ring` is an outline drawn at `radius` (a fraction of the surface). A `slot` is
content positioned between the centre and each seat, at `radius`. They are the
same `radius`, and they cannot drift apart: a slot on a ring lands on the point
`layout.slotPoint(index, radius)` returns, which is on the ellipse
`layout.ringBox(radius)` traces.

```tsx
<RoundTable
  seatCount={6}
  rings={[{ id: "betting-line", radius: 0.72 }]}
  slots={[
    { id: "bet", radius: 0.72, render: (i) => (bets[i] ? <ChipStack amount={bets[i]} size="sm" /> : null) },
  ]}
  glow={isMyTurn}
  renderOverlay={() => (showdown ? <Confetti colors={["#f39c12", "#e74c3c"]} /> : null)}
  renderSeat={(i, box) => <Seat isActive={activeSeat === i} width={box.width} height={box.height} />}
/>
```

`renderOverlay` receives the design box and everything `layoutTable` computed:
every surface box (table, felt, rim, glow), every seat centre, the frame size
after the auto-shrink, and `ringBox()` / `slotPoint()` for anything else you want
to place.

## Table shapes

`shape` is a prop of `CardTable` (and what the presets pin down):

- `"ellipse"` (default) — a round table.
- `"rect"` — a rectangle; `cornerRadius` says how round its corners are, and the
  seats walk its perimeter by arc length instead of an angle, so a wide table
  does not bunch four seats into its corners.
- `"none"` — no rail, no felt, no rim. The design box is the table, and the seats
  are laid out in it. Pass `surface={true}` explicitly for a full-bleed backdrop.

`seatPlacement` (`"ring" | "perimeter" | "row"`) can be set independently, e.g. a
rectangle with its seats on a ring.

A **dealer table** is not an ellipse in a costume: its positions are a head and a
row, laid out with `rowFrames`, never a ring. It draws the same surface
`CardTable` does — a rounded rectangle by default, `shape="none"` for the bare
version — because not being a poker oval is not the same as having no table.

## Components and their props

The [docs site](demo/) has one page per component with a live demo and the full
API table, and `tests/docs-api.test.ts` reads the real interfaces back so those
tables cannot drift. The short version:

| Component | Props |
| --- | --- |
| `CardTable` | `seatCount`, `renderSeat(i, box)`, `startAngle`, `shape`, `cornerRadius`, `seatPlacement`, `surface`, `watermark`, `railClassName`, `feltClassName`, `rings`, `slots`, `center`, `ambient`, `renderOverlay(geometry)`, `seatWidth`, `seatHeight`, `seatOffset`, `seatGap`, `designWidth`, `designHeight`, `railInsetXRatio`, `railInsetYRatio`, `feltGap`, `fit`, `className` |
| `RoundTable` / `SquareTable` | the same minus the shape knobs they already decided |
| `DealerTable` | `head`, `headWidth`, `headHeight`, `headY`, `renderHand(i, box)`, `handCount`, `handWidth`, `handHeight`, `handGap`, `handY`, `designWidth`, `designHeight`, `fit`, `renderOverlay(geometry)`, `className` |
| `FitBox` | `designWidth`, `designHeight`, `fit`, `children` (**called** with `{ width, height, scale }`), `className` |
| `Seat` | states `isActive`, `isWinner`, `isDimmed`, `animated`; `onClick`, `label`, `minTextPx`, `width`, `height`, `className`, `frameClassName`, `frameStyle`. Slots: `header`, `children`, `footer`, `overlay`, `above`, `below`, `topLeft`, `topRight`, `topCenter` |
| `Counter` | `amount`, `label`, `format`, `animate`, `minTextPx` |
| `TurnTimer` | `remaining`, `size`, `stroke`, `tone`, `label`, `title`, `className` |
| `Marker` | `children`, `size`, `tone`, `label`, `className` |
| `PlayingCard` | `card` (`"As"`, `"10h"`, `null` = face down), `size`, `label`, `fourColor`, `revealed`, `flipKey` |
| `CardBack` | `size`, `label`, `className` |
| `CardRow` | children (one card per position), `enter` (`"deal" \| false`), `stagger`, `enterKey`, `overlap`, `arc`, `label`, `className` |
| `CardSlot` | `size`, `label`, `children`, `className` |
| `Confetti` | `count`, `colors`, `className` |

In `@stargazeryan/poker-ui/wager`:

| Component | Props |
| --- | --- |
| `ChipStack` | `amount`, `size`, `layout` (`"stack"` \| `"pile"`), `denominations`, `maxChips` (default 12), `label`, `className` |
| `Chip` | `value`, `color`, `colorClassName`, `spotColor`, `size`, `label`, `className` |
| `AmountSlider` | `value`, `onChange`, `max`, `min`, `step`, `format`, `quick`, `label`, `disabled`, `className` |

Everything the components do is also available as a pure function, one module per
concern:

| Module | Exports |
| --- | --- |
| `frames` | `ringFrames`, `rowFrames`, `gridFrames`, `perimeterFrames`, `fitFrameScale`, `fitRowScale`, `minFrameSeparation`, `FRAME_SHRINK_FLOOR` |
| `surface` | `tableSurface`, `scaledBox`, `scaledRadius`, `insetBox`, `DEFAULT_CORNER_FRACTION` |
| `layout` | `layoutTable`, `fitSeatScale`, `defaultSeatPlacement`, `seatPoint`, `tableRadii`, `seatRingRadii`, `ellipseBox`, `ROW_FRACTION`, `SEAT_SHRINK_FLOOR`, `RIM_GAP`, `GLOW_GAP`, `DESIGN_W`, `DESIGN_H`, `DEFAULT_*` |
| `geometry` | `seatAngle`, `ellipsePoint`, `ringPoints` |
| `cards` | `parseCard`, `describeCard`, `getRankName`, `getSuitName`, `getSuitSymbol`, `isRedSuit`, `isKnownSuit` |
| `cardSize` | `CARD_WIDTH`, `CARD_HEIGHT`, `cardSizeFor` |
| `designScale` | `useDesignScale`, `readableScale`, `MIN_TEXT_PX`, `MAX_TEXT_SCALE` |
| `color` | `parseColor`, `relativeLuminance`, `flatten`, `contrastRatio`, `mostVisible` |
| `sizes` | `SIZES` |
| `fan` | `fanOverlap`, `fanAngles`, `FAN_OVERLAP`, `FAN_MAX_OVERLAP`, `FAN_PIVOT` |
| `motion` | `COUNT_UP_MS`, `STAGGER_MS` |
| misc | `cn`, `nextSeatIndex` |

## Two entry points

```tsx
import { RoundTable, Seat, CardRow } from "@stargazeryan/poker-ui";
import { ChipStack, formatBB } from "@stargazeryan/poker-ui/wager";
```

Chips are about money, which is a property of the games that bet rather than of
cards or tables. A game with no betting imports the core entry and never pulls a
chip set into its bundle. `tests/separation.test.ts` fails if the core ever
re-exports one.

## Amounts and units

Nothing attaches a unit for you. `Counter` renders a plain, locale-grouped number
and `ChipStack` breaks an amount into chips; neither decides that your numbers
are big blinds, dollars or points.

```tsx
<Counter amount={1234} />                                  {/* 1,234   */}
<Counter amount={1234} format={formatBB} />                {/* 61.7 BB */}
<Counter amount={1234} format={(n) => formatBB(n, 100)} /> {/* 12.3 BB */}
```

Amounts in `ChipStack` are in **chip units** (the smallest chip is 1). The
default set is white 1, red 5, blue 10, green 25, black 100; blue is the one that
varies between houses, so it is the one to change first.

## Layout, seat size and responsiveness

Everything is laid out in a fixed **design box** (1200×900 by default) that is
scaled **down** to fit its container. The design box is a **maximum**: a larger
container adds empty space rather than enlarging the table, so the design size is
a real size and the numbers below are real px at 1:1.

| Prop | Default | Meaning |
| --- | --- | --- |
| `designWidth` / `designHeight` | `1200` / `900` | the design size, in CSS px — a **maximum** |
| `railInsetXRatio` / `railInsetYRatio` | `164/1200`, `196/900` | rail inset, as a **fraction** of the box |
| `feltGap` | `11` | felt inset from the rail, design-space px |
| `seatWidth` / `seatHeight` | `160` / `176` | **preferred** seat frame size |
| `seatOffset` | `6` | offset from the seat's flush position at the felt edge, in design-space px; positive moves seats outward, negative inward |
| `seatGap` | `24` | minimum clearance between neighbouring frames |
| `fit` | `"design"` | `"container"` derives the width from the container |
| `maxScale` | `1` | how far a **larger** container may enlarge the box; `Infinity` fills it |

Because the insets are fractions, a custom design box stays in proportion.
Use `<CardTable seatOffset={20} />` to move seat frames 20 design-space px
outward from their flush position at the felt edge, without changing the felt inset.

- **A larger container is empty space by default.** The design box is a maximum,
  so a 1600px container draws a 1200px table, centred. `maxScale={2}` lets it grow
  to twice the design size, and `maxScale={Infinity}` fills the container at any
  size — what 0.8.x did unconditionally, for a table that should track the window.
- **`fit="container"` removes letterboxing.** With the default fit, a
  phone-portrait container (390×700) scales the 4:3 box down and wastes ~58% of
  it. `fit="container"` derives the design width from the container's aspect
  ratio (clamped to 0.5–2.5) instead.
- **Frames shrink to keep their distance.** At 160×176 a 6-seat ring leaves
  161px between neighbours, but a 10-seat ring leaves only 25.6px. Frames shrink
  uniformly (never below 50%) until `seatGap` is honoured. Every `Seat` a table
  renders is told the size that was settled on, so a bare `<Seat />` matches the
  ring on its own; an explicit `width`/`height` still wins.
- **A row shrinks to fit the box.** A ring is kept inside the design box by its
  clamped radii; a row of frames is bounded by the width of the box itself
  (`fitRowScale`), which is why a dealer table with six hands does not run off
  the edge.
- **`seatCount` is not clamped.** 11–16 seats lay out fine (measured: 11 →
  126×139 frames, 16 → 80×88); past roughly 16 the frames sit on the 50% floor
  and genuinely overlap. `seatGap={0}` disables the shrink.

To keep "you" at the bottom, reorder your seat array so the viewer is index 0 —
the package adds no offset. Seat 0 sits at `startAngle` (default 90°, directly
below the centre).

## Reading it at any size

The design box is scaled to fit its container, and **text is scaled with it** —
which is fine until the container is small. Measured: an 11px seat name is drawn
at 6.6px in a 725px-wide container and at 3px on a 390px phone.

So the components that draw their own text keep it at or above a floor. `Seat`
and `Counter` publish the scale they are inside through `useDesignScale()`, and
their own rows are compensated up to `MIN_TEXT_PX` (10) — never by more than
`MAX_TEXT_SCALE` (3), so a table shrunk to a stamp stays one. `minTextPx={0}`
turns it off per component, and anything you draw yourself can do the same:

```tsx
const scale = useDesignScale();   // 1 outside a table, or before measurement
```

| Related | What |
| --- | --- |
| `cardSizeFor(box, count)` | The largest card size whose `count` cards fit a frame — so a seat fills its own box instead of being handed a size by hand, and a ring that shrinks its frames shrinks their cards with them. |
| `FIT_BLEED` | How far outside the design box a decoration may spill before it is clipped (40px). The box used to clip at its own edge, which cut off a seat's bubble, its countdown pill and the winner glow itself. |
| `--color-line` | The outline a declared ring is drawn with, measured at 3.5:1 against the lightest felt and 7.1:1 against its base. It used to be `border-white/10` — 1.2:1, which is invisible. |

Floating slots (`above`, `below`, `topCenter`, `topLeft`, `topRight`) hang off
the frame by a fraction of it, and `above` is anchored to the frame's top edge,
so a bubble stays attached at any frame size.

## Animations

All on by default, each toggleable — except the card turn-over, which happens when you ask for it:

| Effect | Where | Disable with |
| --- | --- | --- |
| Deal-in | `CardRow` | `enter={false}` |
| Card turn-over | `PlayingCard` — give it a `flipKey` | omit `flipKey` |
| Turn glow | `Seat isActive` | `animated={false}` |
| Winner glow | `Seat isWinner` | `animated={false}` |
| Counter count-up | `Counter` | `animate={false}` |
| Ambient felt + spotlight | `CardTable` | `ambient={false}` |
| Your-turn edge glow | `glow` on the table — drawn with or without a felt | `glow={false}` |
| Confetti | `<Confetti />` | render it conditionally |

The CSS animations are disabled automatically under `prefers-reduced-motion`. The
`Counter` count-up is a `requestAnimationFrame` loop, so it is not covered by
that media query — it checks for itself instead.

## "Whose turn is next?"

Turn order is game logic, not UI. Compute it in your engine, pass the result into
`Seat`'s `isActive`, and draw whatever the table edge should show through
`renderOverlay`. One generic helper walks the ring:

```ts
import { nextSeatIndex } from "@stargazeryan/poker-ui";

const next = nextSeatIndex(current, seatCount, {
  dir: 1,                        // +1 clockwise, -1 counter-clockwise
  skip: (i) => players[i].out,   // folded, sitting out, empty
});
```

It wraps, returns `current` when every other seat is skipped, and tolerates a
`NaN` or negative seat count. Heads-up preflop order, blinds, side pots and
run-it-twice are not here, and should not be.

## Theming

The table, the rail, the felt, the card backs, the chips and every animation draw
from the `@theme` tokens in `styles.css`, and every token there is referenced by a
component — so overriding one restyles the table, with no `!important` and no
per-component overrides:

```css
@theme {
  --color-felt: #0b3d2e;
  --color-gold: #ffcc33;
  --color-chip-blue: #1d4ed8;
  --color-surface: #ffffff;   /* the seat frame and the counter pill */
  --color-surface-ink: #111111;
  --color-line: #7a5c12;      /* the outline a declared ring is drawn with */
}
```

The docs site lists every token with the value it ships and has a live editor
that sets these properties on a wrapper.

The **furniture** — the seat frame, the counter pill, the chip count — is tokens
now too: `--color-surface`, `--color-surface-border`, `--color-surface-ink` and
`--color-muted`, plus `--color-line` for the outline a declared ring is drawn
with. Those were Tailwind's own neutrals hard-coded into two components, which is
why a light or a branded table meant overriding a class on every component
instead of setting a token once.

Two things are deliberately not tokens of ours:

- `Confetti`'s `colors` is a prop, because those colours land in inline styles
  that Tailwind's tree-shaking cannot see.
- the **card face** and the standard deck's ink — white stock, red hearts and
  diamonds, black spades and clubs — are Tailwind's palette rather than a token,
  because they are what a playing card looks like rather than what the table
  looks like. Restyle them with `className` (and `frameClassName` on `Seat`), and
  reach for `fourColor` on `PlayingCard` when the suit has to be carried by more
  than red-versus-black.

## Docs site and development

```bash
npm run docs          # docs dev server (imports ../../src, HMR)
npm run docs:build    # builds the package, then the site against dist/
```

`docs:build` compiles the package first and then builds the site against
`dist/index.js` rather than `src`, so the deployed site runs the artefact
consumers actually get.

`PAGES_BASE` is the site's base URL (default `/`). CI builds with
`PAGES_BASE=/poker-ui/` for GitHub Pages. Locally, build with
`PAGES_BASE=./ npm run docs:build` to emit *relative* asset URLs
(`./assets/…`), so `demo/dist/index.html` opens from any subpath — e.g. Live
Server serving the repo root. With the default `/` the page only works when
the site is served from the server's root, and `/assets/…` 404s everywhere
else (a blank page).

```bash
npm install --include=dev

npm run lint          # eslint: hooks, types, and the small habits (no formatter — see eslint.config.js)
npm run typecheck     # tsc --noEmit
npm test              # vitest: unit, component, docs routes, docs-vs-types, separation
npm run test:coverage # the same run with the coverage gate (src/** only)
npm run build         # tsup -> dist (ESM + CJS + d.ts), then dist/compiled.css
npm run build:css     # just the compiled stylesheet (needs dist/ to exist)
npm run test:consumer # pack + install + build a real consumer app, assert the CSS and its ceiling
npm run check:release vX.Y.Z
```

Tests cover the docs, not just the code: `tests/docs.test.tsx` renders every
route and fails if a page throws, `tests/docs-api.test.ts` reads the real
interfaces, the `@theme` tokens and the exported constants back and fails when
any documented list drifts from the source, `tests/separation.test.ts` enforces
the entry-point split and the game-free API, and `tests/games.test.tsx` renders
the four worked examples and asserts what they *do not* draw.

Releases, versioning and the npm trusted-publisher setup are in
[RELEASING.md](RELEASING.md); behaviour changes per version are in
[CHANGELOG.md](CHANGELOG.md).

## License

MIT © 2026 Ryan
