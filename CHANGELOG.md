# Changelog

Newest first. Entries are grouped by what you have to do about them: **Changed**
lists behaviour that differs from the previous release, so it is the section to
read before upgrading.

## Unreleased

### Changed (breaking)

- **`railInsetX` / `railInsetY` are now `railInsetXRatio` / `railInsetYRatio`.**
  They are fractions of the design box, not pixel values. The exported defaults
  are now `DEFAULT_RAIL_INSET_X_RATIO` / `DEFAULT_RAIL_INSET_Y_RATIO`.
- **`seatOffset` now replaces the internal seat-ring overhang.** It offsets the
  seat from its flush position at the felt edge, defaults to `6` to preserve
  the previous layout, and can be set to `0` for a flush position.

## 0.13.0 — the table positions seats, it does not size them

`CardTable` no longer owns the seat frame's size. It lays out `seatCount`
positions and centres whatever `renderSeat` returns on each point, whatever
its dimensions (`translate(-50%, -50%)`), and the laid-out frame size reaches
your seats only through `box`. `renderSeat` also takes a plain record keyed by
slot index — `renderSeat={{ 0: <Seat isActive /> }}` — when you do not need
`box`; the new exported `RenderSeat` type is the union of the two forms.
`seatWidth` / `seatHeight` / `seatGap` stay, but as what they now are: layout
hints that size the ring and drive the auto-shrink, not the drawn size.

`seatAngle` returns its angle wrapped into [0, 360) — seat 5 of 6 is 30°, not
390°. `ellipsePoint` is periodic, so geometry is unchanged; the new exported
`wrapDegrees` is the normalisation, also used by `ringFrames`.

### Changed (read this before upgrading)

- **`deck` is `surface`.** Same boolean (paint rail + felt + rim), new name — in
  a poker library "deck" reads as the card deck. Applies to `CardTable` and
  `DealerTable`.
- **`marginX` / `marginY` are `railInsetX` / `railInsetY`** (fractions of the
  design box), and the constants are `DEFAULT_RAIL_INSET_X` /
  `DEFAULT_RAIL_INSET_Y`. `LayoutOptions` follows.
- **`seatAngle` wraps.** `seatAngle(0, 4, -90)` is now `270`, not `-90`;
  `seatAngle(5, 6)` is `30`, not `390`. No `% 360` needed at call sites.
- **A bare `<Seat />` inside `CardTable` draws at its own default (160×176)**, not
  at the shrunk ring size: `CardTable` no longer provides `SeatSizeContext`.
  Pass the laid-out frame through — `renderSeat={(i, box) => <Seat width={box.width}
  height={box.height} />}` — or size each seat as you like. (`DealerTable` still
  provides the context for its head and hands.)
- **`renderSeat` accepts `{ [index]: node }`** in addition to
  `(index, box) => node`; a missing key renders an empty position. The prop's
  type is the exported `RenderSeat`.

### Also

- `CardTableProps` docstrings rewritten: one line per prop — what it is, the
  default, the contract — with the history left to this changelog. The `rings` /
  `slots` / seats docs now state the pairing: on a ring table a slot at
  `radius: r` sits on the ring of radius `r` at its seat's angle, and a slot
  never reaches the seat frame (`radius` is clamped to the surface; the seat is
  `renderSeat`, on the ring outside the rail).

## 0.12.0 — the card turns over

The card API stopped guessing. A card holds both of its sides, so it can be
*turned over* rather than swapped for another card; a row arranges whatever
children it is handed and never learns how big a card is; and the two things that
did need a card's width — overlapping a large hand, and fitting one into a frame —
are functions you call, not a component that measures for you.

Everything in **Changed** is a rename, a removal or a default that moves, so read
it before upgrading: `CardRow` takes children instead of `cards`, `CardFan` is
gone, and the row's old `animation="flip"` is the card's `flipKey` now.

A documentation pass landed on `main` between 0.11.0 and this release: the `cn`
helper and the `className` merge precedence are written down in the README and on
the theming page; a comment claiming `tailwind-merge` drops a colour beside a
gradient (it does not — it drops a utility of the same *kind*) was corrected; and a
no-op `cn()` around one constant string went with it. No rendering changes.

Sizes, measured on this release: the compiled stylesheet is 28.5 kB minified
against 0.11.0's 28.3 kB — 167 bytes, being four arbitrary-property utilities the
two-sided card needs and a rewritten `card-flip`. No component and no token were
added to it.

### Changed (read this before upgrading)

- **A card is two sides, and `revealed` says which one is showing.** `PlayingCard`
  used to be one side at a time: a face when you held the code, or a `CardBack`
  standing in for it. Both sides are one element now — the back sits at 180°
  behind the face (`preserve-3d`, `backface-visibility`) — so the same card can
  *turn over* instead of being replaced by another. `revealed` picks the side
  (defaulting to `card !== null`, exactly as before), and `flipKey` says when the
  turn happens: on mount, for a card that arrives already revealed, and again
  whenever the value changes, the way `enterKey` re-deals an unchanged hand. The
  turn is one way, back to face, so a key on a hidden card does nothing and a card
  that never gets a key simply appears. `revealed={false}` draws the back of a card
  you *do* hold the code for and renders nothing of that code while it is hidden —
  not the rank, not the suit, and not the accessible name, which stays "face-down
  card". A card a player is not meant to see should not be readable in the DOM.
- **A row arranges; a card is a card.** `CardRow` takes `children`, one child per
  position, and knows nothing else about them: no `cards` array, no `size`, no
  `fourColor`, no `renderCard`, and no `slots` / `placeholder` for a position held
  open (a `CardSlot` holds it open, and goes in the children like any other card).
  So the row cannot draw a card of a size its child is not, and a hand's size is
  the cards' own. Its one animation prop is `enter` (was `animation`, which under a
  two-sided card reads as if the *row* flipped them), with `enterKey` (was
  `animationKey`) to replay it and `stagger` between positions; `enter="deal"` is
  unchanged, and `enter={false}` is how you ask for no arrival at all.
- **The fan is `overlap` plus `arc`, and the row's `overlap` is pixels.**
  `CardFan`'s `overlap` was a fraction of a card width; the row's is a length, and
  it *replaces* the row's gap. `arc` means what it always meant — degrees, spread
  across the hand, decorative — and the row is still never told a card's size to
  draw it. A fanned hand that has to fit a frame is therefore the caller's
  arithmetic: `fanOverlap({ count, cardWidth, fitWidth })` is what `CardFan`'s
  `fitWidth` was doing internally, and it is exported now. The arc is drawn on a
  layer of its own inside the entrance wrapper, because the arrival animates
  `transform` too and the two of them on one element fight — measured: on one
  element the arc is flattened to `matrix(1,0,0,1,0,0)`; nested, it survives.
- **`fourColor` is `PlayingCard`'s prop alone.** It was on the row and the fan,
  which drew the cards for you; both take children now, so it goes on your cards.
- **`card-flip` is a real turn.** The keyframe was `rotateY(90deg)` and
  `scale(0.9)` — half a turn, shrunk — under an opacity fade, which reads as a card
  *appearing* rather than one turning over; it draws `rotateY(180deg)` → `0deg`
  with no opacity and no scale now, so a card animating it turns. Anything else you were animating with
  `--animate-card-flip` will rotate, which is what the name says.

### Removed

| removed | use instead |
| --- | --- |
| `CardFan`, `CardFanProps` | `CardRow` with `overlap` and `arc`, and `fanOverlap` for the number |
| `CardFan`'s `fitWidth` | `fanOverlap({ count, cardWidth, fitWidth })` |
| `CardAnimation` (the type) | `CardEntrance` (`"deal"`, or `false`) |
| `FLIP_MS` | nothing — the turn is the card's (`flipKey`), and a row's pacing is `stagger` |
| `CardRow`'s `cards`, `size`, `fourColor` | `children`, one card per position |
| `CardRow`'s `slots`, `placeholder` | `CardSlot`, in the children |
| `CardRow`'s `animation`, `animationKey` | `enter`, `enterKey` |
| `CardBack` as the way to draw a back | `revealed={false}` on the card — `CardBack` stays for a back with no card behind it |

### Added

- **`PlayingCard`**: `revealed` (which side is showing) and `flipKey` (when it
  turns over).
- **`CardRow`**: `overlap` (px tucked under the card before, replacing the row's
  gap) and `arc` (degrees, about the pivot `FAN_PIVOT` describes).
- **Exports**: `fanOverlap`, `fanAngles`, `FAN_OVERLAP`, `FAN_MAX_OVERLAP`,
  `FAN_PIVOT`. `fanOverlap({ count, cardWidth, overlap?, fitWidth? })` is the px a
  hand of `count` cards at `cardWidth` tucks under to fit `fitWidth` — or the
  fraction `overlap` as px, for a hand with no frame to fit — and
  `fanAngles(count, arc)` is the degrees each card of an arc gets. `FAN_PIVOT` is a
  multiple of a card's *height* (1.35: 35% below its bottom edge), which is why
  turning a card needs no pixel measurement of it, and `FAN_OVERLAP` /
  `FAN_MAX_OVERLAP` bound the fraction `fanOverlap` works in.

### Verified in this release

`npx vitest run` (383 tests), `npm run typecheck`, `npm run build`, the compiled
stylesheet and the docs site build are green, and the sizes above are the minified
output of the shipped stylesheet. The card's own claims were measured in a browser
against the built component rather than inferred: a `revealed={false}` card is
64x88 with its code absent from the DOM and the back drawn at its centre; a
`flipKey` card goes from `rotateY(180deg)` to `matrix(1,0,0,1,0,0)` over 0.5s, and
`prefers-reduced-motion` collapses that to `1e-05s`; a hand at `overlap={20}` lands
its cards' left edges on 0/20/40px with the row's `column-gap` at 0; and
`rotate(-30deg)` beside `animate-deal-in` settles flat at `matrix(1,0,0,1,0,0)` on
one element and keeps `matrix(0.866,-0.5,0.5,0.866,0,0)` when nested — which is why
the arc is nested.

Not run for this entry: `npm run test:consumer`, which packs the tarball and
installs it into a throwaway app, and eslint. Neither can run where this was
written — there is no installable `node_modules` for either — so the consumer smoke
test and the lint gate are the release command's business, not this branch's claim.

## 0.11.0 — readable at any size

**0.10.0 was never published.** If you are upgrading from 0.9.0 — npm's latest —
its section below is part of this release and worth reading first: the removed
aliases are there, and they are the part a 0.9.0 consumer has to act on. It stays a
section of its own rather than being folded into this one because the two passes
were separate work.

A pass over what the table looks like rather than what it does, and then the
pieces it was missing: a countdown, a marker, the one control. Every item in
**Changed** started as a measurement of the built docs site: a betting line at
1.2:1 against the felt, a seat name drawn at 3px on a phone, a bubble cut off by
the box it was drawn in, a winner and a current seat in the same gold. Read that
section before upgrading — the render moves.

Sizes, measured on this release: the compiled stylesheet is ~27 kB (was ~24 kB),
and the consumer smoke test's stylesheet **is now 31.1 kB against its 32 kB
ceiling** — the headroom the ceiling was written with is nearly spent, so the next
addition to the shipped CSS wants the ceiling raised deliberately rather than
bumped by a failure.

### Changed

- **A current seat and a winning seat are drawn in different languages.** Both
  were a gold ring with a gold glow, differing only in brightness (50%→95% against
  90%→100%), so the two most important states were indistinguishable at a glance
  and in greyscale. A current seat stays an **outline** — a 2px gold border and a
  halo, dark inside. A winner is **filled**: the same border under a gold wash
  across the frame, drawn opaque so the felt cannot tint it — every other seat is
  `bg-surface/80`, which under a bright wash is mossy green where the seat crosses
  the felt and amber where it crosses the rail. Both animations are unchanged.
- **A declared ring is drawn in `--color-line`, not `border-white/10`.** Measured
  against the felt gradient, the old outline was 1.2–1.3:1 — a betting line
  nobody could see. The token ships as `#ffd678`: 3.5:1 at the lightest end of the
  felt, 7.1:1 at its base. Override the token to change it, or `className` on the
  ring itself.
- **Floating slots hang off the frame proportionally, and `above` is anchored to
  the frame's top edge.** The offsets were fixed px, so on a ring that shrinks its
  frames (a sixteen-seat ring is 80x88) a -48px bubble covered most of the seat.
  At the default 160x176 every value lands on the px it replaced; `above` moves
  from 48px above the frame to attached to it, so it fits the room the ring
  already leaves. If you relied on the old gap, put the space back in your own
  bubble.
- **The design box clips with a margin instead of at its own edge.** `FitBox` used
  `overflow-hidden`, which cut off anything declared outside a seat frame — the
  action bubble, the countdown pill, the winner glow (a 40px blur). It is now
  `overflow: clip` with `overflow-clip-margin: FIT_BLEED` (40px), so a decoration
  that reaches just past the box is drawn while runaways are still contained. A
  browser without `overflow-clip-margin` behaves exactly as before.
- **A seat's own rows and a counter's amount are kept at or above `MIN_TEXT_PX`
  (10) on screen.** The design box is scaled to fit, and text was scaled with it:
  an 11px name was drawn at 6.6px in a 725px container and 3px on a 390px phone.
  The components now publish the scale they are inside and compensate their own
  text, never by more than `MAX_TEXT_SCALE` (3). Geometry is not compensated —
  only the ink. `minTextPx={0}` switches it off per component.
- **The furniture is themed by tokens.** `Seat`'s body, border and ink and
  `Counter`'s pill and label were Tailwind's own neutrals, hard-coded in the two
  components, so a light or branded table meant overriding a class per component.

### Added

- **`Seat`**: `label` (an accessible name for the frame, and the button's name
  when `onClick` is given) and `minTextPx`. The frame also reports `data-state`
  (`idle` / `active` / `winner` / `dimmed`) and `aria-current` on the current seat
  — "whose turn" was colour-only until now.
- **`Counter`**: `minTextPx`. Its settled amount is an `aria-live` region, so the
  count-up stops being silent to a screen reader.
- **`TurnTimer`** — a countdown ring drawn from one number the caller owns
  (`remaining`, `size`, `stroke`, `tone`, `label`, `title`). It animates nothing and
  schedules nothing, and it is a `progressbar` rather than a live region, because a
  ring that ticks once a second would interrupt whatever is being read out.
- **`Marker`** — the disc every card room draws and every caller drew by hand: a
  dealer button, a bid marker, a rank badge. `children`, `size`, `tone`, `label`.
  Neutral by name on purpose: it carries no opinion about what it marks.
- **`AmountSlider`** (`/wager`) — the library's only control. A labelled range with
  a formatted readout, the formatted amount as its `aria-valuetext`, and optional
  quick-set buttons (`quick`), which is what the docs' own chip examples had been
  writing out of a bare `<input type="range">`.
- **`CardFan`**'s `fitWidth` — the fan chooses its own overlap to fit a width,
  which is the half of that known gap that could be measured. `arc` stays
  decorative, as documented, and is not touched.
- **`--color-warning`** — the token `TurnTimer tone="warning"` draws with.
- **`fourColor`** on `PlayingCard`, `CardRow` and `CardFan`: diamonds blue, clubs
  green, so a suit is not carried by red-versus-black alone — the cue that is
  missing is the one a colour-blind player needs, and at `xs`/`sm` there is no
  room for the suit letter either. Opt-in; the accessible name is unchanged.
- **`ChipStack`**: `layout="pile"` cuts a stack into columns of at most
  `PILE_HEIGHT` (five) — how a counted bet sits on the felt. The `+N` count is a
  legible pill rather than 10px of 40% ink.
- **Tokens**: `--color-surface`, `--color-surface-border`, `--color-surface-ink`,
  `--color-muted`, `--color-line` — all with pickers on the docs' theming page.
- **Exports**: `cardSizeFor`, `useDesignScale`, `readableScale`, `MIN_TEXT_PX`,
  `MAX_TEXT_SCALE`, `FIT_BLEED`, `PILE_HEIGHT`. `cardSizeFor(box, count)` is the
  largest card size whose cards fit a frame, so a seat fills its own box and a
  ring that shrinks its frames shrinks their cards with them.

### Fixed

- A seat's floating slots collided with its own `header` row on a shrunk ring;
  the docs' slots demo showed `above` landing on the frame's name.
- The winner glow and any float on the outermost seat were clipped by the design
  box.
- The shipped `.d.ts` named `useFitBox`'s ref with the React 19 spelling,
  `RefObject<HTMLDivElement | null>`. `@types/react@18`'s `Ref<T>` wants a
  `RefObject` whose type argument is *not* nullable, so a React 18 consumer's own
  `npm run typecheck` failed on `ref={outerRef}` — and the repo's `verify-react-18`
  job failed on it too. It is written out structurally now, which both ends of the
  peer range accept.
- `tests/ssr.test.tsx` ran in the jsdom environment, where the measuring effect is
  chosen as the layout effect at module load, so a React 18 server render warned
  five times in the file that exists to prove it does not. It runs without a DOM
  now, where both React versions are silent.

## 0.10.0 — the review pass

A pass over 0.9.0's leftovers: three names that were doing nothing, a slot radius
that did not clamp the way its ring did, two layouts recomputed on every render,
and the tooling that would have caught all of it. **Removed** is the section to
read before upgrading.

### Removed

- **`SeatLayout` and `EllipseBox`** — type aliases of `FrameBox` and `Box`, kept
  as "the name the docs and older consumers know". They were the last of the
  aliases 0.9.0 set out to delete (`layoutSeats` and `minSeatSeparation` went
  with it); two names for one type is exactly what that release spent itself
  removing. Use `FrameBox` and `Box`.
- **`fitRowScale`'s `height` option** — a documented, required member of
  `RowFitOptions` that the function never read (`void height;`). A public option
  with no effect is worse than no option, because it reads like a knob. `width`,
  `gap`, `maxWidth` and `fraction` are the ones that do something.
- **The internal re-export shims** in `components/CardTable.tsx` and
  `components/PlayingCard.tsx`, along with the comment claiming they kept "an
  import from this module" working: the public entries never went through them,
  and the only importers were this repo's own tests. Nothing public moves — the
  exports map has only ever exposed the two entries and the stylesheets.

### Added

- **`@stargazeryan/poker-ui/compiled.css` — for a consumer who is not running
  Tailwind.** Setup has always had one step people miss, and for a good reason: a
  compiled package's class names are invisible to the consumer's Tailwind build
  until they add `@source`, and missing it renders a styled component library
  unstyled. That is unavoidable for a Tailwind app and pure friction for anyone
  else, so `npm run build` now also emits the stylesheet already compiled —
  utilities, tokens and keyframes in one ~24 kB file — exported as
  `./compiled.css`. It carries deliberately **no preflight**: a reset shipped
  inside a component library would rewrite the app's base styles on import. The
  consumer smoke test builds a second entry that never touches Tailwind and
  asserts the same utilities, tokens and keyframes reach it.
- **`maxScale` — a larger container can enlarge the table again, on purpose.**
  0.9.0 made the design box a maximum, which was the right call (the numbers
  measured in it are real CSS px at 1:1), but it left "fill the container" with
  two answers: raise `designWidth`/`designHeight`, or wrap the table in your own
  `transform: scale()`. `FitBox`, `CardTable` and `DealerTable` take `maxScale`
  now: `1` by default, so nothing changes; `2` grows the table to twice its
  design size; `Infinity` fills the container at any size, which is what 0.8.x
  did unconditionally.
- **`CardRow` and `CardFan` take a `label`** — the row's accessible name, e.g.
  `label="Your hand"`. A row of cards is a group that belongs together and
  nothing said so: a screen reader got a string of `role="img"` cards with no
  idea they were one hand. It is opt-in, and without it no role is added at all,
  because *what* a row is belongs to the caller's game. The reserved positions
  past the end of `cards` are `aria-hidden` now — they hold nothing, so they
  should say nothing.
- **`Chip` and `Denomination` take a `spotClassName`**, with `--color-chip-spot`
  and `--color-chip-spot-ink` behind it. A chip's body is painted by a class and
  its edge spots by a colour *measured* off `color` — the hex — and the two never
  knew about each other. Repaint `--color-chip-white` from a `@theme` block, which
  is the documented way to restyle a chip, and the body moves while the spots keep
  the ink the maths chose for the old hex: a chip repainted dark keeps dark spots,
  which is the invisible-spot problem this measurement was introduced to fix, back
  again through the theming door. `SPOT_CLASSES.light` / `SPOT_CLASSES.ink` are
  the two inks as classes; the measurement stays the default.
- **The test suite has a coverage gate.** `@vitest/coverage-v8` was installed and
  used by nothing: no `coverage` block, no thresholds, so an untested module or a
  deleted test was invisible. `npm run test:coverage` measures `src/**` only —
  measuring everything also counted the docs app and `demo/dist/assets/*.js`, a
  built bundle that scores 0% and moves the total whenever the site is rebuilt —
  and fails below 95% statements, 85% branches, 95% functions and 95% lines —
  checked *per file*, not on the average, because an average absorbs one
  collapsing module completely: `frames.ts` sat at 74.5% of branches with the
  global gate green, and three exported helpers (`gridFrames`, `seatPoint`,
  `ellipseBox`) had no test at all. They do now, along with the guards the
  coverage report had been pointing at, which took the suite from 302 to 324
  tests and `src/**` to 100% statements and lines. CI runs the gate in place of
  the plain test run, so it is one pass rather than two.
- **The consumer smoke test has a CSS ceiling.** It already asserted that every
  utility and token *reaches* a consumer's stylesheet; it now also fails when that
  stylesheet passes 32 kB (28.1 kB today). The number is the whole consumer app's
  CSS, Tailwind's preflight included, so it is a tripwire for the class of
  regression that ships every keyframe to everybody — not a budget.
- **`npm run lint`** — an ESLint flat config (`eslint.config.js`) and an
  `.editorconfig`, with the lint run added to CI. It is there for the class of
  mistake this package has actually made: `react-hooks/rules-of-hooks` refuses
  the hook-in-a-callback that `DealerTable`'s memoised layout had to avoid, and
  on its first run it found a genuinely duplicated import in
  `tests/layout.test.ts`. There is deliberately **no formatter** — prettier was
  measured against this tree and asked for 1,300+ changed lines across half the
  repository, nearly all of it un-picking the hand-laid-out rows in
  `demo/src/docs` — so line breaking stays a human decision.

### Changed

- **Every `Counter` on the page shares one animation loop.** Each counter used to
  own a rAF loop, so a settlement animating nine seat stacks ran nine callbacks,
  nine updates per frame and nine render passes. They subscribe to a single loop
  now, it stops when the last one has finished, and a frame that rounds to the
  number already on screen no longer re-renders at all.
- **`engines.node` is `>=20`.** Vite 6, Vitest 3 and ESLint 10 already required
  it and CI builds on 20; `>=18` was a promise the toolchain could not keep.
- **`CardTable` and `DealerTable` memoise their layout.** `layoutTable` does not
  compute a layout, it searches for one — up to 51 shrink steps, each an O(n²)
  sweep of every frame pair (6,120 of them on a 16-seat ring) — and it ran on
  every render, so a table's cost was a function of how often its parent
  re-rendered.
- **`DealerTable` reads its surface from `tableSurface`** rather than running the
  whole ring layout to keep two fields of it. Same felt, none of the ring.

### Fixed

- **A slot declared outside the surface is clamped to it.** `layout.slotPoint`
  multiplied the radius straight through while `ringBox` clamped it, so a slot at
  `radius: 1.2` was drawn 87px past the rail its own ring was pinned to — the
  drift the shared `slotPoint` / `ringBox` pair exists to prevent, fixed for
  0..1 and left broken outside it. Both clamp identically now, and
  `MIN_SLOT_RADIUS` is a real floor rather than a constant nothing read.
- **`Counter` exposes the amount, not the counting.** The number animates through
  every intermediate value, so it is now `aria-hidden` and the settled amount is
  written once beside it — a screen reader reads "Main: 240", not sixty frames of
  "173", "198", "219".
- **`Seat` takes the space key.** It fired `onClick` and left the default action
  alone, so pressing space also scrolled the page.
- **The edge glow is drawn on a table with no felt.** `glow` did nothing with
  `deck={false}` — the default with `shape="none"` — because the entire surface
  layer is skipped there, so `glow={isMyTurn}` asked for a halo and silently got
  none. It is the one decoration that needs nothing drawn under it, so
  `CardTable` and `DealerTable` draw it themselves now, and the prop means the
  same thing on every shape. `watermark` and `ambient` stay tied to the felt, and
  now say so: a watermark is drawn *on* the felt and the ambient light is a light
  *on* it.
- **`ellipseBox` and `surface.insetBox` are one implementation.** They were two
  copies of the same conversion, which is how the reference page came to call one
  of them "the one place that conversion happens".
- **A CommonJS consumer was handed ESM types.** The exports map declared a single
  top-level `types` condition for both module systems, so `.` and `./wager`
  resolved to `dist/index.d.ts` however they were imported, and the built
  `dist/index.d.cts` was unreachable — which is to say useless. `attw` reported
  both entries as "Masquerading as ESM". Types are resolved per condition now,
  and that check runs in CI.
- **`fitRowScale` read "no width limit" as "no room".** `maxWidth: Infinity` — a
  box that cannot constrain anything — returned the 0.5 floor and shrank the row,
  while the docstring's own promise ("the largest uniform scale at which the row
  fits") is satisfied at 1. Only a limit that is zero, negative or nonsense is the
  floor now.
- **React 18 logged five server-render warnings per page.** `FitBox` measured in a
  `useLayoutEffect`, and React 18 warns that such an effect "does nothing on the
  server" once per component that has one: measured on react-dom 18.3.1 with the
  built package, the four table types and `FitBox` produced five warnings where
  React 19 produces none. The effect is chosen per environment now, which removes
  the warning without changing a rendered byte. `tests/ssr.test.tsx` renders every
  component on the server and asserts React stays quiet.

### Docs

- **The `@stargazeryan/poker-ui/recipes` subpath does not exist** and never
  shipped: the source comments pointed at it, `package.json` has never exported
  it. They now point at the worked examples, `demo/src/examples/games.tsx`.
- README's theming section claimed every colour comes from a theme token. It now
  names the two exceptions.
- `.gitattributes` normalises line endings to LF, so a checkout made on Windows
  no longer turns the whole tree into a diff.

### CI

- **The types are checked the way a consumer resolves them.** The package ships
  dual ESM/CJS with separate `.d.ts` and `.d.cts`, and which one a consumer gets
  depends on *their* module setting — a shape that can look right here and still
  resolve wrongly there, as it did. `attw` runs on the packed tarball in CI
  (pinned, ignoring `no-resolution` for the two stylesheet subpaths, which are
  assets with no declarations to resolve).
- **The release gate required the entry points and `src/styles.css`, but not
  `dist/compiled.css`** — the other published stylesheet, added in this release.
  A broken `build:css` would have shipped an entry that resolves to nothing, with
  the gate green.
- **`permissions: contents: read`**, so the workflow's token is not the
  repository default.
- **A second job runs the suite on React 18**, the bottom of the peer range,
  which nothing had ever checked. It downgrades `react`, `react-dom` and their
  types and runs the type check and the unit tests — and the server-render test
  in this release is what would fail if the measuring effect went back to warning
  on 18.

## 0.9.0 — the design box is a maximum

### Changed

- **A container larger than the design box no longer enlarges the table.**
  `FitBox` scaled the design box up as well as down, so what a table actually
  measured was decided by whatever container it landed in: a 1600px container drew
  a 1600px-wide table, and every number written in the box's units — the 160×176
  seat frame, the 11px felt inset, the card sizes — came out larger than it was
  designed to be.

  The design box is a **maximum** now. At most it is drawn 1:1 and centred; a
  smaller container scales the whole box down by one factor, exactly as before. So
  the design size is a real size in CSS px, and the numbers measured in it are
  real sizes at 1:1 rather than an arbitrary unit that the container rewrites.

  **If you were relying on the upscale** — a container wider than `designWidth`,
  which the table used to fill — it is now drawn at its design size with empty
  space around it. Raise `designWidth`/`designHeight` to the largest size you want
  the table to reach, or wrap the table in your own `transform: scale()` if you
  want it to fill the container on one axis regardless. `fit="container"` still
  removes the empty space within the cap.

  Nothing about the layout itself changes: the ratio still decides the table's
  shape, the seat ring and where everything sits. Only the factor is capped.

### Removed

- **Every name that was deprecated in 0.8.0 is gone.** 0.8.0 renamed them and kept
  an alias so the upgrade would not be a rewrite. The alias has now had its
  release, so it is doing nothing but costing you a `@deprecated` squiggle.

  | removed | use instead |
  | --- | --- |
  | `Pot`, `PotProps` | `Counter`, `CounterProps` |
  | `HoleCards`, `HoleCardsProps` | `CardRow` with `animation="deal"` |
  | `CommunityCards`, `CommunityCardsProps` | `CardRow` with `animation="flip"` |
  | `layoutSeats` | `layoutTable` |
  | `minSeatSeparation` | `minFrameSeparation` |
  | `DEAL_STAGGER_MS` | `STAGGER_MS` |
  | `FLIP_STAGGER_MS` | `FLIP_MS` |
  | `Seat`'s `badge` | `Seat`'s `topRight` |

  `badge` was the same "one slot, two props" problem as the rest of this release:
  it was documented as *a legacy alias of `topRight`* and drawn two pixels away
  from it, which is not an alias — it is two ways to say the same thing, with the
  code sample in the docs using both at once.

  The two card-row presets are worth spelling out, because their defaults move
  onto `CardRow` itself: `size="lg"` + `animation="deal"` + `animationKey` (was
  `dealKey`) for a hand, and `size="md"` + `animation="flip"` +
  `placeholder="empty"` for a board.

  `minSeatSeparation` was the odd one out — the reference page called it a
  deprecated alias while the source never carried the `@deprecated` tag, so
  nothing was actually warning you. Both are consistent now: the name is gone.

## 0.8.1 — the first published release of the split

**0.8.0 was tagged but never published**, so if you are upgrading from 0.7.0 this
is the first version you can install from npm — and the **0.8.0 entry below is
part of this release**. Read it too: that is where the renamed props, the removed
game tables and the `/wager` entry point are explained. This release's own changes
sit on top of it.

Because 0.8.0 never shipped, nothing in here is a second breaking step: for
anyone on 0.7.0 the whole move to table types is one minor bump, and the middle
number already carries it.

Three fixes to what the table actually draws — one of them a missing prop rather
than a wrong pixel, all of them found by looking at the table, which is the part a
type check cannot see.

### Changed

- **`DealerTable` draws a table.** It used to paint nothing at all — no rail, no
  felt, no rim — on the reasoning that a dealer table has no ellipse to draw.
  Not being a poker oval is not the same as having no surface, so it draws one
  now, from the same `layoutTable` call `CardTable` uses, which is what stops the
  two tables' felt from drifting apart. The default is a rounded rectangle;
  `shape="none"` gives you the old bare version back, and `deck={false}` paints
  nothing.

  What separates it from `CardTable` is the **arrangement**, and that is
  unchanged: its positions are a head and a row, never a ring.

- **A square table is drawn as a rectangle, not a circle.** The outer glow, the
  spotlight and the sheen mask were written as `rounded-[50%]` while the rail,
  the felt, the rim and the watermark followed the surface's own radius. On a
  round table that is invisible; on a square one it was a gold circle sitting
  behind a rounded rectangle, and a sheen clipped to an ellipse that cut the
  felt's corners off.

- **The felt's ambient light is one light, not two.** The sheen swept across the
  felt on a 22s linear loop while the spotlight breathed on a 7s one: two
  unrelated periods, so the felt spent most of its time in a combination nobody
  chose (their least common multiple is 154s) and a few of those read as a
  lighting glitch. The sheen is static now and only its opacity moves, on the
  same 7s `ease-in-out` cycle as the spotlight.

  `--animate-felt-shimmer` keeps its name and its keyframe name; only the value
  changed, from `felt-shimmer 22s linear infinite` to
  `felt-shimmer 7s ease-in-out infinite`. If you had overridden it, note that it
  no longer animates `background-position`.

### Fixed

- **The edge glow no longer covers the seat frames, and there is a prop for it.**
  The layout has always computed `boxes.glow` and the library never drew it, so
  every caller drew it themselves in `renderOverlay` — which is a layer *above*
  the seats — and the "your turn" halo landed on top of the seat frames. Every
  call site copied `rounded-[50%]` while doing it, which is a circle on a square
  table again.

  `CardTable` and `DealerTable` take `glow` now, and the table draws it in the
  surface layer, behind the seats: `glow={isMyTurn}`. The table still does not
  know what a turn is — it knows where the rail is.

### Added

- **`DealerTable` takes the surface props `CardTable` has** — `shape`,
  `cornerRadius`, `deck`, `ambient`, `watermark`, `railClassName`,
  `feltClassName`, `marginX`, `marginY`, `feltGap` — so a dealer table can be
  restyled to the same degree a round one can. All optional; the defaults are
  what most callers want.

## 0.8.0 — the split

The library no longer has a poker table in it. It has **table types** — shapes —
and a separate `/wager` entry point for anything about money. Nothing in the main
entry names a game any more.

The reason is the one a consumer hits first: a table called `PokerTable` or
`BlackjackTable` is no use to a game nobody has written yet. A round table, a
square table and a dealer table are.

### Changed (read this before upgrading)

- **There is no `PokerTable`, `BigTwoTable`, `BlackjackTable` or
  `DragonGateTable`.** `PokerTable` used to be an alias of `CardTable`; it is now
  gone rather than repointed, because the thing that made a table "poker" was a
  betting line — and a betting line is a `ring` the caller declares.

  ```tsx
  // 0.7.0 — the table knew
  <PokerTable seatCount={6} renderBet={(i) => <ChipStack amount={bets[i]} />} betRadiusScale={0.72} />

  // 0.8.0 — you know
  <RoundTable
    seatCount={6}
    rings={[{ id: "betting-line", radius: 0.72 }]}
    slots={[{ id: "bet", radius: 0.72, render: (i) => <ChipStack amount={bets[i]} /> }]}
  />
  ```

  The four game compositions this release used to ship as components now live in
  the docs' worked examples (`demo/src/examples/games.tsx`), where they are built
  out of the same two entry points a consumer has.

- **`CardTable` lost `bets`, `renderBet` and `betRadiusScale`, and no longer
  draws a betting line.** The line was drawn unconditionally — a game with no
  betting got a golden ring it never asked for — and it was computed inside the
  layout, so "is there betting" had leaked into the geometry. It is now two
  opt-in props: `rings` (outlines) and `slots` (content positioned between the
  centre and each seat). A slot at radius `r` lands exactly on the ring at radius
  `r` (`layout.ringBox(r)` / `layout.slotPoint(i, r)`), which is the drift this
  library spent 0.7.0 fixing.

- **The suit watermark is no longer painted for you.** `watermark` is a prop and
  defaults to nothing: `♠♥♦♣` on the felt is a card-room decoration, not part of
  a table.

- **`shape` replaced the single hard-coded ellipse.** `shape` is
  `"ellipse" | "rect" | "none"`, `cornerRadius` rounds a rectangle, and
  `seatPlacement` (`"ring" | "perimeter" | "row"`) says where the seats go. With
  `shape="none"` no rail, felt or rim is drawn at all — pass `deck={true}`
  explicitly if you want a full-bleed backdrop anyway.

- **`HoleCards` and `CommunityCards` are deprecated**: they are `CardRow` with an
  animation. Both still work and are not going away this release.
  **`Pot` is deprecated**: it is `Counter`, with the original as a live alias.

  ```tsx
  <CardRow cards={hand} size="lg" />                     {/* was HoleCards   */}
  <CardRow cards={board} size="md" animation="flip" />   {/* was CommunityCards */}
  <Counter label="Main" amount={240} />                  {/* was Pot         */}
  ```

  One behaviour change comes with it: inside `cards`, `null` now always means a
  **face-down card**. `CommunityCards` rendered it as an empty position, so the
  old behaviour is `placeholder="empty"` (which is what the wrapper passes for
  you). Past the end of the array is always an empty position, which is what
  `slots` already did.

- **`Seat` lost `winnerCrown`.** A crown is a decoration, not a state — pass it
  through `topLeft`.

- **One prop per slot: the array and node forms are gone.** A slot that has
  geometry to hand over is a render function and nothing else. `CardTable` lost
  `seats` and `overlay`; `DealerTable` lost `hands` and its plain-node `overlay`.

  ```tsx
  // 0.7.0 — two ways, and an array cannot see the geometry
  <CardTable seats={hands.map((h) => <Seat />)} overlay={<Confetti />} />

  // 0.8.0 — one way, and it gets the geometry
  <CardTable
    renderSeat={(i, box) => <Seat width={box.width} height={box.height} />}
    renderOverlay={() => <Confetti />}
  />
  ```

  Why the function survives: it hands you `box` (the laid-out centre and the
  frame size after the auto-shrink), which an array of nodes cannot reach, and
  `renderOverlay` hands you `layout`. The array form's only advantage was a
  shorter call site, and it cost a precedence rule (`seats` won when both were
  passed), two things to document and two paths to test. `DealerTable`'s
  `overlay` became `renderOverlay(geometry)` so both tables spell that slot the
  same way — a caller switching table types changes a prop's value, not its
  name. `tests/separation.test.ts` fails if any of the removed spellings grows
  back.

  `Pot`, `HoleCards` and `CommunityCards` are unaffected: they are deprecated
  aliases, not removed.

- **`layoutSeats` is now `layoutTable`** (the old name still works), and
  `minSeatSeparation` is `minFrameSeparation`. `Layout.boxes` is
  `{ table, felt, rim, glow }` — no `boxes.bettingLine`, no `betRx`, no `betRy`.
  `Layout` gained `ringBox(radius)`, `ringRadius(radius)` and
  `slotPoint(index, radius)`, and carries `shape`, `seatPlacement` and `radius`.

- **`LayoutOptions`**: `betRadiusScale` is gone; `shape`, `cornerRadius`,
  `seatPlacement`, `rimGap` and `glowGap` replaced it.

### Moved — the `/wager` entry point

Chips are about money, which is a property of the games that bet rather than of
cards or tables. They are still here, one subpath over:

```tsx
import { ChipStack, formatBB } from "@stargazeryan/poker-ui/wager";
```

`Chip`, `ChipStack`, `chipBreakdown`, `chipCount`, `chipsTotal`,
`chipSpotColor`, `DEFAULT_DENOMINATIONS`, `ChipProps`, `ChipStackProps`,
`Denomination`, `ChipStackEntry`, `BB` and `formatBB` all moved there and are no
longer exported from the main entry. A card game with no betting no longer pulls
a chip set into its bundle.

### Added

- **`RoundTable`, `SquareTable`, `DealerTable` and `TABLE_TYPES`** — the table
  types. Round and square are `CardTable` with the surface decided; `DealerTable`
  is one frame at the head and a row opposite it, built from `FitBox` and
  `rowFrames` and therefore with no surface in it to draw.
- **`FitBox` / `useFitBox`** — the design box and the scale-to-fit, on their own.
  `FitBox`'s `children` is **called** with `{ width, height, scale }`.
- **`frames.ts`** — `ringFrames`, `rowFrames`, `gridFrames`, `perimeterFrames`,
  `fitFrameScale`, `fitRowScale`, `minFrameSeparation`, `FRAME_SHRINK_FLOOR`.
  Positioning strategies that return the same `FrameBox`, so a seat, a hand and a
  meld are the same thing to them.
- **`CardRow`**, **`CardFan`** (overlapping cards, optionally arced — thirteen
  cards at any readable size are wider than a seat frame) and **`CardSlot`** (a
  reserved position with a dashed outline, so a game's final shape can be laid
  out before any card exists).
- **`Counter`** — the amount pill, renamed. No unit is attached.
- **`surface.ts`** — `tableSurface`, `scaledBox`, `scaledRadius`, `insetBox`,
  `Box`, `TableShape`, `SeatPlacement`, `DEFAULT_CORNER_FRACTION`.
- **`layoutTable`**, `defaultSeatPlacement`, `ROW_FRACTION`.
- **`CARD_WIDTH` / `CARD_HEIGHT`** — the px table the artwork is drawn with, so a
  fan and a slot stop re-deriving it from class names.
- **`STAGGER_MS` / `FLIP_MS`**, with `DEAL_STAGGER_MS` / `FLIP_STAGGER_MS` kept as
  aliases.
- `CardRow`'s `animation` (`"deal" | "flip" | false`), `stagger`, `animationKey`,
  `slots` and `placeholder`.

### Fixed

- `CardTable` drew a betting line whether or not the caller had any betting.
- `CardTable` painted a hard-coded `♠♥♦♣` watermark on every table.
- A row of frames (`seatPlacement="row"`, or `DealerTable`) kept its preferred
  width however narrow the box was and ran off the edge. A ring is bounded by its
  clamped radii; a row was bounded by nothing. `fitRowScale` bounds it now.
- `FitBoxProps` inherited three of its five props, so the docs' prop table could
  have documented a prop with no code behind it. They are declared out in full.

### Verified in this release

`npm test` (unit, component, docs routes and docs-vs-types), `npm run typecheck`,
`npm run build`, `npm run docs:build` and `npm run test:consumer` — the last one
packs the tarball, installs it into a throwaway Vite + Tailwind app that follows
the README literally, and asserts both entry points arrive in the bundle.

Two test files exist purely to keep this release honest:
`tests/separation.test.ts` (the core has no chip, no big blind and no game name
in it; the table types are built on the core and never the reverse; every worked
example imports only the two published entries) and `tests/games.test.tsx` (four
games, three table types, and the negative assertions: the shedding game draws no
ring, no slot and no felt decoration, and the two dealer-table games draw no
surface at all).

## 0.7.0 — 2026-10-27

`CardTable` no longer holds game state. It lays out and it draws; the caller
decides what is true. Five props went away, which is why this is a minor under
0.x — if the CHANGELOG's Changed section is non-empty, the middle number moves.

### Changed (read this before upgrading)

- **`CardTable` no longer knows whose turn it is, who won, or which seat is
  yours.** `yourTurn`, `winnerSeats`, `confetti`, `confettiColors` and
  `yourSeatIndex` are gone. In their place: an `overlay` / `renderOverlay` slot,
  and a standalone `Confetti`.

  ```tsx
  // 0.6.0
  <CardTable yourTurn winnerSeats={[0]} confetti yourSeatIndex={0} />

  // 0.7.0 — your state, your decorations
  <CardTable
    renderOverlay={({ layout }) => (
      <>
        {isMyTurn && <div style={layout.boxes.glow} className="absolute animate-turn-glow rounded-[50%]" />}
        {winners.length > 0 && <Confetti colors={["#f39c12", "#e74c3c"]} />}
      </>
    )}
  />
  ```

  A seat glows because you passed `Seat isWinner`, not because the table worked
  something out from an index.
- **`renderSeat` no longer receives `isYou`**, and `SeatBox` no longer carries
  it. The table says *where* a seat is, never *who* is sitting in it — compute
  that in your own state and pass `isActive` / `isWinner` / `isDimmed` to the
  `Seat` you render. The signature is `renderSeat(index, box)`; the box moved
  from third argument to second.
- `Seat`'s states, `ambient`, and the felt/rail/token surface are unchanged.
  `.animate-turn-glow` still ships and is still used (`Seat isActive`), so a
  caller-drawn ring can use it as before.

### Added

- `CardTable`: `overlay?: ReactNode` and
  `renderOverlay?: (geometry: TableOverlayGeometry) => ReactNode` — a layer
  inside the scaled design box, above the seats and `pointer-events-none`, for
  whatever the caller wants up there. `renderOverlay` is handed the design box
  and everything `layoutSeats` computed: every ellipse box (table, felt, rim,
  glow, betting line), every seat centre, and the frame size after the
  auto-shrink.
- `Confetti` (`count`, `colors`, `className`) — the falling pieces as a component
  you decide when to render. `.animate-confetti` and `@keyframes confetti` keep
  reaching consumer CSS through it.
- `TableOverlayGeometry` type.

## 0.6.0 — 2026-10-26

Behaviour changes put this in the minor position: under 0.x, semver treats the
middle number as the breaking one. 0.5.0 was already on the registry, so this
release could not reuse it.

### Changed (read this before upgrading)

- **`Pot` no longer formats amounts as big blinds.** `amount={240}` used to render
  `"12 BB"` — the component divided by a hard-coded `BB = 20` and appended a poker
  unit. It now renders a plain, locale-grouped number, because a generic component
  does not know whether your amounts are chips, dollars or points.
  Migration: `<Pot amount={n} format={formatBB} />`, and `formatBB(amount, bb)`
  now takes the big blind because 20 is rarely the right one.
- **`CardTable` no longer clamps `seatCount` to 2–10.** A 12-seat table silently
  rendered 10 seats; it now renders 12. The seat ring shrinks frames until
  `seatGap` is honoured, which carries 11–16 seats (measured: 11 → 126×139,
  16 → 80×88). Past roughly 16 the frames sit on the 50% shrink floor and overlap.
  The floor is 1.
- **`Seat`'s `width`/`height` default to the size the surrounding table laid out**
  (through a context), so `seatGap` now applies to the `seats` array form too, and
  a bare `<Seat />` inside a table matches the ring. An explicit width still wins.
- **`PlayingCard` and `CardBack` gained `role="img"` with accessible names**
  ("Ace of spades" instead of the fragments "A" and "♠"). Override with `label`.
- **The theming tokens work now.** They were documented but unreferenced, so
  Tailwind emitted none of them and overriding them did nothing. Every token in
  `styles.css` is drawn with by a component.
- **The reduced-motion rule is scoped to this package's animation classes**
  instead of `*, *::before, *::after`, which used to disable the host app's own
  animations. `Pot`'s count-up also honours it now (a rAF loop that no media
  query could reach).
- `CardTable`'s seat frames are auto-shrunk with the context in place, so
  `renderSeat`'s box argument is no longer the only way to get the size.

### Added

- `ChipStack` / `Chip` — an amount broken into a real chip stack (greedy
  breakdown: white 1, red 5, blue 10, green 25, black 100), drawn as SVG with a
  measured-contrast edge-spot colour. `maxChips` caps a large bet.
- Pure helpers, one module per concern: `chipBreakdown`, `chipsTotal`,
  `chipCount`, `chipSpotColor`, `DEFAULT_DENOMINATIONS` (`chips`);
  `describeCard`, `getRankName`, `getSuitName`, `getSuitSymbol`, `isRedSuit`,
  `isKnownSuit` (`cards`); `parseColor`, `relativeLuminance`, `flatten`,
  `contrastRatio`, `mostVisible` (`color`); `SIZES` (`sizes`);
  `COUNT_UP_MS`, `DEAL_STAGGER_MS`, `FLIP_STAGGER_MS` (`motion`).
- `layoutSeats` now returns every ellipse it draws as `boxes`
  (table / felt / rim / glow / bettingLine) plus `betRx`/`betRy`, so nothing
  recomputes the geometry. `ellipseBox`, `RIM_GAP`, `GLOW_GAP`,
  `DEFAULT_SEAT_W`, `DEFAULT_SEAT_H` exported alongside.
- `CardTable`: `designWidth`, `designHeight`, `marginX`, `marginY`, `feltGap`,
  `seatGap`, `fit="container"` (fills the container instead of letterboxing),
  `confettiColors`. `renderSeat` receives a third argument (`SeatBox`).
- `HoleCards.dealKey` to replay the deal for an unchanged hand.
- A documentation site (per-component pages, live demos, live token editor, an
  honest "Known gaps" page) that builds against the packed `dist`.
- Test suite: 186 tests over 13 files, a packed-package consumer smoke test, and
  a guard that keeps the docs' API tables honest against the real interfaces.

### Fixed

- The betting line was drawn from a module constant while the chips were
  positioned from `betRadiusScale`: any non-default scale put the chips off the
  line (56.7px at 0.85, 100.3px at 0.95).
- `Pot`'s count-up could run **backwards**: it mixed rAF timestamps with
  `performance.now()`, two clocks with different origins, making the eased value
  leave [0, 1]. Interrupting it also restarted from a stale origin.
- `HoleCards` dealt once and never again — the wrappers were keyed by index, so
  React reused the elements and a reused element does not restart a CSS animation.
- The white chip's edge spots were white on white: a 1.13:1 contrast ratio.
- `nextSeatIndex` returned `NaN` for a `NaN`/`Infinity` seat count.
- The package could not be type-checked on a clean checkout: the docs' import of
  its own name resolved through `dist/`, which does not exist before `npm run
  build`. Fixed with a `paths` mapping to `src`.

### Removed

- Referenced by nothing, verified by search: `--color-wood`/`--color-wood-dark`,
  `--animate-card-deal` with its `card-deal` keyframes, `--animate-bubble-pop`
  with `bubble-pop`, the `Box` type, and `declaration` in `tsconfig.json` (a no-op
  beside `noEmit`).

### Packaging

- `tailwindcss` is now a declared peer dependency. The README always required it,
  but npm could not warn about it, and it is not optional: without it the
  components render unstyled.
- `engines: { node: ">=18" }`, an explicit `default` condition and a
  `./package.json` export, and `prepublishOnly` running the type check, tests and
  build so an unbuilt or broken tarball cannot be published.
