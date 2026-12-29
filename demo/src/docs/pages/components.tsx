import { useState } from "react";
import {
  CARD_WIDTH,
  CardBack,
  CardRow,
  CardSlot,
  CardTable,
  Confetti,
  Counter,
  DEFAULT_FELT_GAP,
  DEFAULT_RAIL_INSET_X_RATIO,
  DEFAULT_SEAT_OFFSET,
  DEFAULT_RAIL_INSET_Y_RATIO,
  DESIGN_H,
  DESIGN_W,
  FitBox,
  PlayingCard,
  FAN_OVERLAP,
  fanOverlap,
  Seat,
  layoutTable,
  minFrameSeparation,
  seatAngle,
  useFitBox,
  type CardSize,
  type SeatPlacement,
  type TableShape,
} from "@stargazeryan/poker-ui";
import {
  Chip,
  ChipStack,
  DEFAULT_DENOMINATIONS,
  chipBreakdown,
  chipCount,
  chipsTotal,
  formatBB,
  type Denomination,
} from "@stargazeryan/poker-ui/wager";
import { ApiTable, Btn, Callout, Demo, Field, H2, P, Prop, Row, Stepper, inlineMd } from "../ui";
import { DOC_BY_SLUG } from "../registry";
import { CARD_TABLE_CONTROLS, CONFETTI_PALETTES } from "../inventory";
import { SAMPLE, BET_RING, betSlots, PlayerInfo, SeatRow, handHalf, renderPlayers } from "../../examples/parts";

export function Sec({ slug }: { slug: string }) {
  const doc = DOC_BY_SLUG[slug];
  return (
    <>
      <p className="mt-3 text-sm leading-relaxed text-neutral-300">{inlineMd(doc.summary)}</p>
      <H2>Examples</H2>
    </>
  );
}

export function Api({ slug }: { slug: string }) {
  const doc = DOC_BY_SLUG[slug];
  return (
    <>
      <H2>API</H2>
      <ApiTable rows={doc.props} caption={`${doc.title} props`} />
      {doc.slots && <ApiTable rows={doc.slots} caption="Slots" />}
    </>
  );
}

/* ----------------------------------------------------------------- Chips -- */

export function ChipsPage() {
  const [amount, setAmount] = useState(487);
  const [cap, setCap] = useState(12);

  const entries = chipBreakdown(amount);
  const count = chipCount(entries);
  const total = chipsTotal(entries);

  const dollars: Denomination[] = [
    { value: 100, label: "$100", color: "#1a1a2e", className: "fill-chip-black" },
    { value: 20, label: "$20", color: "#2980b9", className: "fill-chip-blue" },
    { value: 5, label: "$5", color: "#c0392b", className: "fill-chip-red" },
    { value: 1, label: "$1", color: "#ecf0f1", className: "fill-chip-white" },
  ];

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">Chips</h1>
      <p className="mt-3 text-sm leading-relaxed text-neutral-300">
        Everything on this page lives in the{" "}
        <Prop>@stargazeryan/poker-ui/wager</Prop> entry point, not the main one: chips are about money on the table,
        which a game with no betting should not have to carry. Import them from the subpath.
      </p>
      <Sec slug="chip-stack" />

      <Demo
        title="An amount becomes chips"
        description={
          <>
            The split runs in <Prop>chipBreakdown</Prop>, exported on its own so you can show the breakdown without
            drawing it. Amounts are in <strong>chip units</strong> — the smallest chip is 1 — not big blinds, and
            whatever is left below the smallest chip is reported rather than rounded up.
          </>
        }
        code={`import { ChipStack, chipBreakdown } from "@stargazeryan/poker-ui/wager";

const entries = chipBreakdown(487);
// [{ value: 100, count: 4 }, { value: 25, count: 3 },
//  { value: 10, count: 1 }, { value: 1, count: 2 }]

<ChipStack amount={487} size="lg" label="487" />`}
      >
        <div className="flex flex-col items-center gap-6">
          <Stepper label="amount" value={amount} min={0} max={1500} onChange={setAmount} />
          <ChipStack
            amount={amount}
            size="lg"
            label={<span className="font-mono text-xs text-gold-light">{amount}</span>}
          />
          <div className="overflow-hidden rounded-lg border border-white/10">
            <table className="text-left text-sm">
              <thead>
                <tr className="bg-white/[0.03] text-[10px] uppercase tracking-wider text-neutral-500">
                  <th className="px-3 py-2 font-semibold">Chip</th>
                  <th className="px-3 py-2 font-semibold">Value</th>
                  <th className="px-3 py-2 font-semibold">How many</th>
                </tr>
              </thead>
              <tbody>
                {entries.length === 0 && (
                  <tr>
                    <td className="px-3 py-2 text-neutral-500" colSpan={3}>
                      nothing to stack
                    </td>
                  </tr>
                )}
                {entries.map((entry) => (
                  <tr key={entry.value} className="border-t border-white/[0.06]">
                    <td className="px-3 py-2">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 rounded-full border border-white/20"
                          style={{ background: entry.color }}
                        />
                        <span className="font-mono text-[12px] text-neutral-300">{entry.label ?? entry.value}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-[12px] text-neutral-300">{entry.value}</td>
                    <td className="px-3 py-2 font-mono text-[12px] text-gold">{entry.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Row className="justify-center">
            <Field label="physical chips:" value={count} />
            <Field label="adds up to:" value={total} />
            {total !== amount && <Field label="below the smallest chip:" value={amount - total} />}
          </Row>
        </div>
      </Demo>

      <Demo
        title="Denominations are yours"
        description={
          <>
            Blue is 10 by default, because plenty of rooms use 10 and plenty use 20. Swap the set and both the
            breakdown and the faces follow. Here blue is 20 and the labels read as dollars.
          </>
        }
        code={`const dollars = [
  { value: 100, label: "$100", color: "#1a1a2e", className: "fill-chip-black" },
  { value: 20,  label: "$20",  color: "#2980b9", className: "fill-chip-blue"  },
  { value: 5,   label: "$5",   color: "#c0392b", className: "fill-chip-red"   },
  { value: 1,   label: "$1",   color: "#ecf0f1", className: "fill-chip-white" },
];

<ChipStack amount={141} denominations={dollars} />`}
      >
        <div className="flex flex-wrap items-end justify-center gap-10">
          <div className="flex flex-col items-center gap-2">
            <ChipStack amount={141} size="lg" />
            <Field label="default set (blue=10):" value="141" />
          </div>
          <div className="flex flex-col items-center gap-2">
            <ChipStack amount={141} size="lg" denominations={dollars} />
            <Field label="blue=20, dollars:" value="141" />
          </div>
        </div>
      </Demo>

      <Demo
        title="maxChips keeps a big bet readable"
        description={
          <>
            A 10,000 bet is a hundred black chips. The stack keeps the biggest denominations and says how many it left
            off. The accessible name always describes the whole amount, not just the chips drawn.
          </>
        }
        code={`<ChipStack amount={10000} maxChips={12} />`}
      >
        <div className="flex flex-col items-center gap-5">
          <Stepper label="maxChips" value={cap} min={1} max={30} onChange={setCap} />
          <ChipStack amount={10000} size="md" maxChips={cap} />
        </div>
      </Demo>

      <Demo
        title="Sizes"
        description="22 / 30 / 42px wide; the stack offsets itself in proportion."
        code={`<ChipStack amount={60} size="sm" />\n<ChipStack amount={60} size="md" />\n<ChipStack amount={60} size="lg" />`}
      >
        <div className="flex items-end justify-center gap-10">
          {(["sm", "md", "lg"] as const).map((size) => (
            <ChipStack
              key={size}
              amount={60}
              size={size}
              label={<span className="font-mono text-[10px] text-neutral-400">{size}</span>}
            />
          ))}
        </div>
      </Demo>

      <Api slug="chip-stack" />

      <Demo
        title="A pile, not a tower"
        description={
          <>
            <Prop>layout=&quot;pile&quot;</Prop> cuts the stack into columns of at most <Prop>PILE_HEIGHT</Prop> (five) —
            how a bet that has been counted out actually sits on the felt, and far easier to count than one tall tower at
            a seat&apos;s chip size.
          </>
        }
        code={`<ChipStack amount={1000} size="sm" layout="pile" />`}
      >
        <div className="flex items-end justify-center gap-10">
          <ChipStack
            amount={1000}
            size="sm"
            label={<span className="font-mono text-[10px] text-neutral-400">stack</span>}
          />
          <ChipStack
            amount={1000}
            size="sm"
            layout="pile"
            label={<span className="font-mono text-[10px] text-neutral-400">pile</span>}
          />
        </div>
      </Demo>

      <H2>Chip</H2>
      <p className="mt-3 text-sm leading-relaxed text-neutral-300">{inlineMd(DOC_BY_SLUG["chip"].summary)}</p>
      <Demo
        title="The default set"
        description={
          <>
            Each chip names itself for screen readers, carries eight edge spots clipped to the body, and takes its
            colour from <Prop>--color-chip-*</Prop> through a <Prop>fill-*</Prop> utility — so the chip palette is
            themeable exactly like the felt and the gold. The spots pick themselves: white, except on a light body,
            where white spots would sit at 1.1:1 and disappear.
          </>
        }
        code={`<Chip value={100} color="#1a1a2e" colorClassName="fill-chip-black" size="lg" />`}
      >
        <div className="flex items-end justify-center gap-4">
          {DEFAULT_DENOMINATIONS.map((d) => (
            <Chip key={d.value} value={d.value} color={d.color} colorClassName={d.className} size="lg" />
          ))}
        </div>
      </Demo>
      <Api slug="chip" />
    </>
  );
}

/* ------------------------------------------------------------- CardTable -- */

function SeatGapDemo() {
  const [count, setCount] = useState(10);
  const [gap, setGap] = useState(24);
  const geo = layoutTable({
    count,
    designWidth: DESIGN_W,
    designHeight: DESIGN_H,
    railInsetXRatio: DEFAULT_RAIL_INSET_X_RATIO,
    railInsetYRatio: DEFAULT_RAIL_INSET_Y_RATIO,
    feltGap: DEFAULT_FELT_GAP,
    seatWidth: 240,
    seatHeight: 112,
    seatGap: gap,
    startAngle: 90,
  });
  const actual = minFrameSeparation(geo.seats);
  const shrunk = geo.seatW < 240 || geo.seatH < 112;

  return (
    <>
      <Row className="mb-3 justify-center">
        <Stepper label="seats" value={count} min={2} max={20} onChange={setCount} />
        <Stepper label="seatGap" value={gap} min={0} max={80} step={4} onChange={setGap} />
      </Row>
      <Row className="mb-3 justify-center">
        <Field label="frames:" value={`${geo.seatW}×${geo.seatH}`} />
        <Field label="closest gap:" value={`${actual.toFixed(1)}px`} />
        <Field label="shrunk:" value={shrunk ? "yes" : "no"} />
      </Row>
      <div className="aspect-[4/3] max-h-[560px] w-full">
        <CardTable
          seatCount={count}
          seatGap={gap}
          /* A seat is a row, so the frame is landscape: 240x112 is what keeps `md`
             cards beside the name instead of behind it. */
          seatWidth={240}
          seatHeight={112}
          renderSeat={(i, box) => (
            <SeatRow
              width={box.width}
              height={box.height}
              isActive={i === 1}
              info={<PlayerInfo index={i} />}
              hold={handHalf()}
            />
          )}
          center={<Counter label="Main" amount={487} />}
        />
      </div>
    </>
  );
}

/* ------------------------------------------------------------ playground -- */

/**
 * One control per *tunable* prop — `inventory.ts` holds the list and
 * tests/docs-api.test.ts fails if a prop that is not seat/center content has no
 * control here. That is the difference between "the demo shows a table" and
 * "the demo lets you move every knob".
 */
const PLAYGROUND_INITIAL: Record<string, number | boolean | string> = {
  seatCount: 6,
  startAngle: 90,
  seatWidth: 240,
  seatHeight: 112,
  seatGap: 24,
  designWidth: DESIGN_W,
  designHeight: DESIGN_H,
  railInsetXRatio: DEFAULT_RAIL_INSET_X_RATIO,
  railInsetYRatio: DEFAULT_RAIL_INSET_Y_RATIO,
  feltGap: DEFAULT_FELT_GAP,
  seatOffset: DEFAULT_SEAT_OFFSET,
  cornerRadius: 120,
  shape: "ellipse",
  seatPlacement: "ring",
  surface: true,
  ambient: true,
  fit: "design",
  // the cap the playground's slider can reach; 1 is the library's default
  maxScale: 1,
  className: false,
  // Not CardTable props: what the *caller* decides to declare and draw.
  glow: true,
  confetti: true,
  palette: CONFETTI_PALETTES[0].label,
};

function CardTablePlayground() {
  const [v, setV] = useState(PLAYGROUND_INITIAL);
  const num = (prop: string) => v[prop] as number;
  const bool = (prop: string) => v[prop] as boolean;
  const set = (prop: string, value: number | boolean | string) => setV((s) => ({ ...s, [prop]: value }));

  const numeric = CARD_TABLE_CONTROLS.filter((c) => c.kind === "number");
  const toggles = CARD_TABLE_CONTROLS.filter((c) => c.kind === "boolean");
  const choices = CARD_TABLE_CONTROLS.filter((c) => c.kind === "enum" || c.kind === "palette");

  const count = Math.max(1, Math.floor(num("seatCount")));
  const geo = layoutTable({
    count,
    designWidth: num("designWidth"),
    designHeight: num("designHeight"),
    railInsetXRatio: num("railInsetXRatio"),
    railInsetYRatio: num("railInsetYRatio"),
    feltGap: num("feltGap"),
    seatWidth: num("seatWidth"),
    seatHeight: num("seatHeight"),
    seatOffset: num("seatOffset"),
    seatGap: num("seatGap"),
    startAngle: num("startAngle"),
    shape: v.shape as TableShape,
    seatPlacement: v.seatPlacement as SeatPlacement,
    cornerRadius: num("cornerRadius"),
  });
  const gap = minFrameSeparation(geo.seats);
  const palette = CONFETTI_PALETTES.find((p) => p.label === v.palette) ?? CONFETTI_PALETTES[0];
  const frame = `${Math.round(geo.seatW)}×${Math.round(geo.seatH)}`;

  return (
    <>
      <div className="grid grid-cols-1 gap-3 border-b border-white/10 p-4 sm:grid-cols-2 lg:grid-cols-3">
        {numeric.map((c) => (
          <Stepper
            key={c.prop}
            label={c.prop}
            value={num(c.prop)}
            min={c.min ?? 0}
            max={c.max ?? 100}
            step={c.step ?? 1}
            format={(n) => ((c.step ?? 1) < 1 ? n.toFixed(3) : String(n))}
            onChange={(n) => set(c.prop, n)}
          />
        ))}
      </div>

      <Row className="border-b border-white/10 p-4">
        {toggles.map((c) => (
          <Btn key={c.prop} active={bool(c.prop)} onClick={() => set(c.prop, !bool(c.prop))}>
            <span title={c.hint}>{c.prop}</span>
          </Btn>
        ))}
      </Row>

      <Row className="gap-4 border-b border-white/10 p-4">
        {choices.map((c) => (
          <span key={c.prop} className="flex items-center gap-1">
            <span className="mr-1 font-mono text-[11px] text-neutral-500">{c.prop}</span>
            {c.options?.map((option) => (
              <Btn key={option} active={String(v[c.prop]) === option} onClick={() => set(c.prop, option)}>
                {option}
              </Btn>
            ))}
          </span>
        ))}
      </Row>

      <Row className="gap-4 border-b border-white/10 p-4">
        <span className="mr-1 font-mono text-[11px] text-neutral-500">overlay</span>
        <Btn active={bool("glow")} onClick={() => set("glow", !bool("glow"))}>
          your-turn ring
        </Btn>
        <Btn active={bool("confetti")} onClick={() => set("confetti", !bool("confetti"))}>
          <span title="renders <Confetti />">confetti</span>
        </Btn>
        {CONFETTI_PALETTES.map((p) => (
          <Btn key={p.label} active={v.palette === p.label} onClick={() => set("palette", p.label)}>
            {p.label}
          </Btn>
        ))}
      </Row>

      <Row className="border-b border-white/10 px-4 py-3">
        <Field label="seats:" value={count} />
        <Field label="frames:" value={frame} />
        <Field label="closest gap:" value={`${gap.toFixed(1)}px${gap < 0 ? " — overlapping" : ""}`} />
        <Field label="shrunk:" value={geo.seatW < num("seatWidth") - 0.5 || geo.seatH < num("seatHeight") - 0.5 ? "yes" : "no"} />
      </Row>

      <div className="aspect-[4/3] max-h-[560px] w-full">
        <CardTable
          seatCount={count}
          startAngle={num("startAngle")}
          seatWidth={num("seatWidth")}
          seatHeight={num("seatHeight")}
          seatOffset={num("seatOffset")}
          seatGap={num("seatGap")}
          designWidth={num("designWidth")}
          designHeight={num("designHeight")}
          railInsetXRatio={num("railInsetXRatio")}
          railInsetYRatio={num("railInsetYRatio")}
          feltGap={num("feltGap")}
          cornerRadius={num("cornerRadius")}
          shape={v.shape as TableShape}
          seatPlacement={v.seatPlacement as SeatPlacement}
          surface={bool("surface")}
          ambient={bool("ambient")}
          fit={v.fit as "design" | "container"}
          className={bool("className") ? "outline-dashed outline-1 outline-amber-400/60" : undefined}
          /* The betting line is a ring the caller declares and the chips are a
             slot — the table names neither. */
          rings={[BET_RING]}
          slots={betSlots(SAMPLE.bets)}
          glow={bool("glow")}
          renderOverlay={() => (bool("confetti") ? <Confetti colors={[...palette.colors]} /> : null)}
          renderSeat={(i, box) => (
            <SeatRow
              width={box.width}
              height={box.height}
              isActive={i === 0 && bool("glow")}
              isWinner={bool("confetti") && i === 0}
              info={<PlayerInfo index={i} />}
              // The half sizes its own cards now, so the playground's frame steppers
              // (`seatWidth`/`seatHeight`) reach the hand without a `cardSize` here.
              hold={handHalf(i === 0 ? SAMPLE.hand : SAMPLE.faceDown)}
            />
          )}
          center={
            <div className="flex flex-col items-center gap-2">
              <CardRow enter={false}>{handOf(SAMPLE.board.slice(0, 3), "md")}</CardRow>
              <Counter label="Main" amount={487} format={formatBB} />
            </div>
          }
        />
      </div>
    </>
  );
}

export function CardTablePage() {
  const [count, setCount] = useState(6);
  const [turn, setTurn] = useState(true);
  const [winner, setWinner] = useState(false);

  // `seatAngle` returns the angle already wrapped into [0, 360) — seat 5 of 6
  // is 30°, not 390° — so the readout needs no normalising.
  const angles = Array.from({ length: count }, (_, i) => `${seatAngle(i, count).toFixed(0)}°`).join(" / ");

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">CardTable</h1>
      <Sec slug="card-table" />

      <Demo
        title="Seat count"
        description={<>Seats divide 360° evenly from seat 0 at <Prop>startAngle</Prop> (90° = directly below the centre). Angles: <span className="font-mono text-neutral-300">{angles}</span></>}
        previewClassName="p-0 overflow-hidden"
        code={`<CardTable
  seatCount={6}
  startAngle={90}
  renderSeat={(i, box) => (
    <Seat width={box.width} height={box.height} header={<b>{i}</b>}>
      <CardRow>{hands[i].map((c, i) => <PlayingCard key={i} card={c} size="sm" />)}</CardRow>
    </Seat>
  )}
  center={<Counter label="Main" amount={487} />}
/>`}
      >
        <div className="w-full">
          <Row className="justify-center border-b border-white/10 py-3">
            {[2, 3, 4, 6, 9, 10, 12, 16].map((n) => (
              <Btn key={n} onClick={() => setCount(n)} active={count === n}>
                {n}
              </Btn>
            ))}
          </Row>
          <div className="aspect-[4/3] max-h-[560px] w-full">
            <CardTable
              seatCount={count}
              seatWidth={240}
              seatHeight={112}
              renderSeat={renderPlayers()}
              center={<Counter label="Main" amount={487} />}
            />
          </div>
        </div>
      </Demo>

      <Demo
        title="The betting line is a ring you declare"
        description={
          <>
            The table draws no line of its own. A betting line is a <Prop>ring</Prop> at a radius, and the chips on it
            are a <Prop>slot</Prop> that places content between the centre and each seat — declarative, and impossible
            to drift apart, because both are positioned from the same layout. A game with no betting simply declares
            none and gets neither.
          </>
        }
        previewClassName="p-0 overflow-hidden"
        code={`<CardTable
  rings={[{ id: "betting-line", radius: 0.72 }]}
  slots={[{
    id: "bet",
    radius: 0.72,
    render: (i) => bets[i] ? <ChipStack amount={bets[i]} size="sm" /> : null,
  }]}
  renderSeat={(i, box) => <Seat width={box.width} height={box.height} />}
/>`}
      >
        <div className="aspect-[4/3] max-h-[560px] w-full">
          <CardTable
            seatCount={6}
            rings={[BET_RING]}
            slots={betSlots(SAMPLE.bets)}
            seatWidth={240}
            seatHeight={112}
            renderSeat={renderPlayers()}
            center={<Counter label="Main" amount={487} />}
          />
        </div>
      </Demo>

      <Demo
        title="The overlay: edge effects and celebrations"
        description={
          <>
            The table has no <Prop>yourTurn</Prop> and no <Prop>winnerSeats</Prop> — it does not know that anything is
            happening. <Prop>glow</Prop> draws the rail halo when <em>your</em> state says so, and it is drawn behind the
            seats; <Prop>renderOverlay</Prop> hands you the geometry for everything that belongs on top — confetti, a
            settlement banner.
          </>
        }
        previewClassName="p-0 overflow-hidden"
        code={`<CardTable
  glow={isMyTurn}
  renderOverlay={() => (showdown ? <Confetti colors={["#f39c12", "#e74c3c"]} /> : null)}
  renderSeat={(i, box) => <Seat isActive={myTurnSeat === i} width={box.width} height={box.height} />}
/>`}
      >
        <div className="w-full">
          <Row className="justify-center border-b border-white/10 py-3">
            <Btn onClick={() => setTurn((v) => !v)} active={turn}>
              your turn
            </Btn>
            <Btn onClick={() => setWinner((v) => !v)} active={winner}>
              showdown
            </Btn>
          </Row>
          <div className="aspect-[4/3] max-h-[560px] w-full">
            <CardTable
              seatCount={6}
              seatWidth={240}
              seatHeight={112}
              glow={turn}
              renderOverlay={() => (winner ? <Confetti colors={["#f39c12", "#e74c3c", "#2ecc71"]} /> : null)}
              renderSeat={(i, box) => (
                <SeatRow
                  width={box.width}
                  height={box.height}
                  isActive={turn && i === 2}
                  isWinner={winner && i === 2}
                  info={<PlayerInfo index={i} />}
                  hold={handHalf()}
                />
              )}
              center={<Counter label="Main" amount={487} />}
            />
          </div>
        </div>
      </Demo>

      <Demo
        title="shape and seatPlacement"
        description={
          <>
            <Prop>shape</Prop> picks the boundary — <Prop>&quot;ellipse&quot;</Prop>, a <Prop>&quot;rect&quot;</Prop>{" "}
            with <Prop>cornerRadius</Prop>, or <Prop>&quot;none&quot;</Prop> for no surface at all — and{" "}
            <Prop>seatPlacement</Prop> picks where the seats go: a <Prop>ring</Prop>, a rectangle&apos;s{" "}
            <Prop>perimeter</Prop>, or a <Prop>row</Prop>. Mixing them is allowed: a rectangle with its seats on a
            ring, a rectangle with no felt. <Prop>surface</Prop> draws the rail and felt (on by default, except with{" "}
            <Prop>shape=&quot;none&quot;</Prop>).
          </>
        }
        previewClassName="p-6 overflow-x-auto"
        align="start"
        code={`<CardTable shape="rect" seatPlacement="perimeter" cornerRadius={60} surface />
<CardTable shape="none" seatPlacement="row" />`}
      >
        <div className="flex gap-6">
          {[
            { label: 'shape="rect"', shape: "rect" as const, seatPlacement: "perimeter" as const },
            { label: 'shape="none"', shape: "none" as const, seatPlacement: "row" as const },
          ].map((o) => (
            <div key={o.label}>
              <div className="mb-2 font-mono text-[11px] text-neutral-400">{o.label}</div>
              <div className="h-[320px] w-[240px] overflow-hidden rounded-lg border border-white/10">
                <CardTable
                  seatCount={6}
                  shape={o.shape}
                  seatPlacement={o.seatPlacement}
                  renderSeat={(i, box) => (
                    <Seat
                      width={box.width}
                      height={box.height}
                      frameClassName="p-1"
                      header={<span className="w-full text-center text-[9px]">{i === 0 ? "you" : i}</span>}
                    />
                  )}
                />
              </div>
            </div>
          ))}
        </div>
      </Demo>

      <Demo
        title="Seat frames shrink to keep their distance"
        description={
          <>
            Measured on the real layout helpers (<Prop>layoutTable</Prop>, <Prop>minFrameSeparation</Prop> — both
            exported). At 160×176 a 6-seat ring leaves 161px between neighbours, but a 10-seat ring leaves only 25.6px.
            Frames shrink uniformly (never below 50%) until <Prop>seatGap</Prop> is honoured, and{" "}
            <Prop>renderSeat</Prop> receives the size it settled on. The same mechanism is why 11–16 seats work at all;
            past ~16 the frames sit on the shrink floor and overlap.
          </>
        }
        previewClassName="p-4"
        code={`<CardTable
  seatCount={10}
  seatGap={24}          // 0 disables the shrink
  renderSeat={(i, box) => (
    // box is the frame the ring was laid out for
    <Seat width={box.width} height={box.height} />
  )}
/>`}
      >
        <SeatGapDemo />
      </Demo>

      <Demo
        title="Every parameter"
        description={
          <>
            Every tunable <Prop>CardTable</Prop> prop, live: the design box, the rail and felt insets, the frame size,
            the auto-shrink, the shape and seat placement, the decorations. The readout under the controls comes from{" "}
            <Prop>layoutTable</Prop> — the same call the component makes.
          </>
        }
        previewClassName="p-0 overflow-hidden"
        align="start"
        code={`<CardTable
  seatCount={6} startAngle={90}            // ring
  seatWidth={160} seatHeight={176}         // preferred frame
  seatGap={24}                             // clearance, auto-shrink
  designWidth={1200} designHeight={900}    // the design box
  railInsetXRatio={164 / 1200} railInsetYRatio={196 / 900} // rail inset
  feltGap={11}                             // felt inset
  shape="ellipse" cornerRadius={120}       // the boundary
  seatPlacement="ring" surface                // where the seats go, draw the felt
  fit="design" ambient                     // scaling, spotlight + shimmer
  renderOverlay={({ layout }) => (…)}      // the ring, the confetti — your call
/>`}
      >
        <CardTablePlayground />
      </Demo>

      <H2>Who decides what</H2>
      <P>
        The table lays out and draws; it never decides. There is no <Prop>yourTurn</Prop> and no{" "}
        <Prop>winnerSeats</Prop> on it — it holds no game state at all. The caller passes <Prop>isActive</Prop> /{" "}
        <Prop>isWinner</Prop> to the <Prop>Seat</Prop>s it renders, declares the rings and slots it wants, and puts
        edge effects and celebrations in <Prop>renderOverlay</Prop>. Everything the table knows is geometry, and{" "}
        <Prop>renderOverlay</Prop> hands you all of it — which is why a your-turn ring is one line rather than a prop.
        The demo above shows exactly that, and its <em>show code</em> has the snippet:
      </P>
      <P>
        <Prop>geometry.layout</Prop> is exactly what <Prop>layoutTable</Prop> returned: every surface box (table, felt,
        rim, glow), every seat centre and the frame size after the auto-shrink, plus <Prop>ringBox(radius)</Prop> and{" "}
        <Prop>slotPoint(index, radius)</Prop> to place anything else on the real surface.
      </P>

      <H2>Confetti</H2>
      <p className="mt-3 text-sm leading-relaxed text-neutral-300">{inlineMd(DOC_BY_SLUG["confetti"].summary)}</p>
      <Api slug="confetti" />
      <Demo
        title="Confetti"
        description={
          <>
            Fills whatever box it is rendered into — here a plain <Prop>relative</Prop> div, in the table it is the
            design box via <Prop>renderOverlay</Prop>. It animates for as long as it is mounted, so unmount it to stop it.
          </>
        }
        previewClassName="p-0 overflow-hidden"
        code={`<Confetti count={60} colors={["#f39c12", "#e74c3c", "#2ecc71", "#3498db"]} />`}
      >
        <div className="relative h-[280px] w-full bg-neutral-950">
          <Confetti count={60} colors={["#f39c12", "#e74c3c", "#2ecc71", "#3498db"]} />
        </div>
      </Demo>

      <Api slug="card-table" />
    </>
  );
}

/* ------------------------------------------------------------------ Seat -- */

export function SeatPage() {
  const [clicks, setClicks] = useState(0);
  const [active, setActive] = useState(true);
  const [dimmed, setDimmed] = useState(false);

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">Seat</h1>
      <Sec slug="seat" />

      <Demo
        title="States"
        description={
          <>
            Three generic states, all animated by default and all switchable. A crown over the winner is a decoration,
            not a state, so <Prop>isWinner</Prop> draws the frame and you pass the crown through <Prop>topLeft</Prop>.
          </>
        }
        code={`<Seat isActive />
<Seat isWinner topLeft={<span>👑</span>} />
<Seat isDimmed />`}
      >
        <div className="flex flex-wrap items-start justify-center gap-6">
          <Seat
            isActive={active}
            header={<span className="w-full text-center font-semibold">isActive</span>}
            footer={<span className="w-full text-center font-mono text-gold-light">100 BB</span>}
          >
            <CardRow enter={false}>{handOf(SAMPLE.hand, "sm")}</CardRow>
          </Seat>
          <Seat
            isWinner
            topLeft={<span className="text-base leading-none">👑</span>}
            header={<span className="w-full text-center font-semibold">isWinner</span>}
            footer={<span className="w-full text-center font-mono text-gold-light">340 BB</span>}
          >
            <CardRow enter={false}>{handOf(["Ah", "Ad"], "sm")}</CardRow>
          </Seat>
          <Seat
            isDimmed={dimmed}
            header={<span className="w-full text-center font-semibold">isDimmed</span>}
            footer={<span className="w-full text-center font-mono text-neutral-400">folded</span>}
          >
            <CardRow enter={false}>{handOf(SAMPLE.faceDown, "sm")}</CardRow>
          </Seat>
        </div>
      </Demo>
      <Row className="mt-3 justify-center">
        <Btn onClick={() => setActive((v) => !v)} active={active}>
          isActive
        </Btn>
        <Btn onClick={() => setDimmed((v) => !v)} active={dimmed}>
          isDimmed
        </Btn>
        <Btn onClick={() => setActive(false)}>animated=false</Btn>
      </Row>

      <Demo
        title="Slots"
        description="A seat is just a frame with named slots. Every slot is optional; an unused one renders nothing."
        code={`<Seat
  header={...}      above={...}      topLeft={...}
  children={...}    below={...}      topRight={...}
  footer={...}                       topCenter={...}
  overlay={...}
/>`}
      >
        <Seat
          header={<span className="w-full text-center text-[10px] text-sky-300">header</span>}
          footer={<span className="w-full text-center text-[10px] text-sky-300">footer</span>}
          overlay={<span className="text-[10px] text-sky-300">overlay</span>}
          above={<span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] text-sky-200">above</span>}
          below={<span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] text-sky-200">below</span>}
          topLeft={<span className="text-[10px] text-sky-300">topLeft</span>}
          topRight={<span className="text-[10px] text-sky-300">topRight</span>}
          topCenter={<span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] text-sky-200">topCenter</span>}
        >
          <span className="text-[10px] text-sky-300">children</span>
        </Seat>
      </Demo>

      <P>
        A floating slot hangs off the frame by a fraction of its height rather than by a fixed pixel offset, so a ring
        that shrinks its frames — sixteen seats end up at 80x88 — keeps them tight instead of dropping them on the name.
        {" "}
        <Prop>above</Prop> is anchored to the frame&apos;s top edge, so a bubble stays attached whatever height it is.
        And the box a table is drawn in is clipped with a <Prop>FIT_BLEED</Prop> margin rather than at its own edge, so a
        bubble or a glow that reaches just past the box is drawn rather than cut off.
      </P>
      <P>
        The frame&apos;s own rows are kept at or above <Prop>MIN_TEXT_PX</Prop> on screen — up to the{" "}
        <Prop>MAX_TEXT_SCALE</Prop> cap of 3x, because past that the text is wider than the frame it sits in. An 11px
        name is 6.6px in a 725px container and 3px on a phone without the floor; at 0.267 — a 1200x900 box in a
        320x240 container — the cap binds and the name lands at 8.8px, which is where a table drawn as a stamp is
        allowed to be one. Pass <Prop>minTextPx={'{0}'}</Prop> to switch the floor off.
      </P>

      <P>
        A frame can be named with <Prop>label</Prop>, and the three states are drawn in different languages rather
        than at three brightnesses. A current seat is an <em>outline</em> — a gold border and a halo, dark inside —
        and a winner is <em>filled</em>: the same border under a gold wash mixed into the surface colour, so the felt
        cannot tint it where the seat crosses the rail. Put side by side they used to be one drawing at two opacities,
        a 1px border and a 10% tint apart, with a second hairline that only made the border look thicker — a
        difference that did not survive greyscale, which is the one thing a fill does. <Prop>isDimmed</Prop> is the
        third state: a grey outline, no fill.
      </P>

      <Demo
        title="Interactive"
        description={<><Prop>onClick</Prop> makes the frame a real button: <Prop>role=&quot;button&quot;</Prop>, <Prop>tabIndex=0</Prop>, Enter and Space both fire, and a focus ring appears.</>}
        code={`<Seat onClick={() => sit(3)} header={<b>sit here</b>} />`}
      >
        <div className="flex flex-col items-center gap-3">
          <Seat
            onClick={() => setClicks((c) => c + 1)}
            header={<span className="w-full text-center font-semibold">sit here</span>}
            footer={<span className="w-full text-center font-mono text-neutral-400">empty</span>}
          />
          <Field label="clicks:" value={clicks} />
        </div>
      </Demo>

      <Demo
        title="The container: two halves that never meet"
        description={
          <>
            A seat on these tables is a <strong>container</strong> with two halves. The left half is who is sitting
            there — a name and a stack. The right half is what they are holding: a hand, a chip stack, or nothing at
            all. Neither half knows about the other; the container knows only how big the frame is. The frames on the
            right are the same container filled three ways.
          </>
        }
        code={`<Seat width={240} height={112}>\n  <div className="flex w-full items-center justify-between gap-2">\n    <span className="shrink-0" style={{ width: 72 }}>{info}</span>\n    <span className="shrink-0">{hold}</span>\n  </div>\n</Seat>`}
      >
        <div className="flex flex-wrap items-start justify-center gap-10">
          <div className="rounded-xl border border-dashed border-sky-400/40 p-4">
            <div className="mb-3 text-[10px] tracking-wider text-sky-300 uppercase">the container</div>
            <Seat width={240} height={112}>
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className="flex shrink-0 items-center justify-center rounded-md border border-dashed border-sky-400/50 text-center text-[10px] text-sky-200"
                  style={{ width: 72, height: 88 }}
                >
                  seat info
                </span>
                <span
                  className="flex shrink-0 items-center justify-center rounded-md border border-dashed border-sky-400/50 px-4 text-center text-[10px] text-sky-200"
                  style={{ height: 88 }}
                >
                  the hand
                </span>
              </div>
            </Seat>
          </div>
          <div className="flex flex-wrap items-start gap-6">
            {[
              { info: <PlayerInfo index={0} />, hold: <CardRow enter={false}>{handOf(SAMPLE.hand, "md")}</CardRow> },
              { info: <PlayerInfo index={5} stack={null} />, hold: <ChipStack amount={60} size="sm" /> },
              { info: <PlayerInfo index={4} />, hold: null },
            ].map((half, i) => (
              <Seat key={i} width={240} height={112}>
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="shrink-0" style={{ width: 72 }}>
                    {half.info}
                  </span>
                  <span className="shrink-0">{half.hold}</span>
                </div>
              </Seat>
            ))}
          </div>
        </div>
      </Demo>

      <P>
        <strong>The container has two halves and the halves never meet.</strong> The left half is who is sitting
        there; the right half is what they are holding. That is why a hand stays a <Prop>CardRow</Prop> and a wager
        stays a <Prop>ChipStack</Prop>, and why neither is a prop of the seat: the container splits a frame and{" "}
        <em>nothing else</em>, so a table can put a fan in the right half, or chips, or nothing, without the left half
        hearing about it.
      </P>

      <P>
        It used to be a column — name, hand, stack, all in one 160x176 frame — and in a column the hand and the name
        compete for the same middle: at <Prop>md</Prop> two cards are <strong>40% of a portrait frame&apos;s
        area</strong> (measured on the six-seat flop example), which made a hidden hand the largest thing in a seat
        that is mostly about who is sitting there. A row wants a landscape frame: 240x112 keeps <Prop>md</Prop> cards
        and drops the two rows a portrait frame was reserving height for, and 240x96 drops the hand to{" "}
        <Prop>sm</Prop> — both measured, which is why the number is 112. Two seats keep the column, for the same
        reason: a shedding game&apos;s thirteen cards are a fan rather than a row, and a bank game&apos;s seat holds a
        wager, which is what its right half carries.
      </P>

      <Api slug="seat" />
    </>
  );
}

/* --------------------------------------------------------------- Counter -- */

export function CounterPage() {
  const [amount, setAmount] = useState(240);
  const [animated, setAnimated] = useState(true);

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">Counter</h1>
      <Sec slug="counter" />

      <Demo
        title="Count-up"
        description={`Click fast — the counter keeps easing toward the new target without ever jumping backwards. The default rendering is the plain number ${amount.toLocaleString()}: no unit is invented, because the library does not know what your numbers mean.`}
        code={`<Counter label="Main" amount={amount} />`}
      >
        <div className="flex flex-col items-center gap-4">
          <Counter label="Main" amount={amount} animate={animated} />
          <Row className="justify-center">
            <Btn onClick={() => setAmount((a) => a + 100)}>+100</Btn>
            <Btn onClick={() => setAmount((a) => Math.max(0, a - 100))}>-100</Btn>
            <Btn onClick={() => setAmount(0)}>reset</Btn>
            <Btn onClick={() => setAnimated((v) => !v)} active={!animated}>
              animate=false
            </Btn>
          </Row>
        </div>
      </Demo>

      <Demo
        title="Custom formatting"
        description={
          <>
            The default is a plain number. Pass <Prop>format</Prop> for anything else — including{" "}
            <Prop>formatBB</Prop> from <Prop>@stargazeryan/poker-ui/wager</Prop>, which takes the big blind as an
            argument because 20 is rarely the right one for your table.
          </>
        }
        code={`<Counter amount={1234} format={(n) => "$" + n.toLocaleString()} />
<Counter amount={1234} format={formatBB} />                 // 61.7 BB
<Counter amount={1234} format={(n) => formatBB(n, 100)} />  // 12.3 BB`}
      >
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Counter amount={1234} format={(n) => "$" + n.toLocaleString()} />
          <Counter amount={1234} format={formatBB} />
          <Counter amount={1234} format={(n) => formatBB(n, 100)} />
          <Counter amount={1234} label="Main" format={(n) => `${n} chips`} />
        </div>
      </Demo>

      <P>
        The settled amount is a live region, so a screen reader hears <Prop>&quot;Main: 240&quot;</Prop> once rather than
        sixty frames of a count-up. Inside a table the amount and its label are also kept at or above{" "}
        <Prop>MIN_TEXT_PX</Prop> on screen, like a seat&apos;s own rows and up to the same{" "}
        <Prop>MAX_TEXT_SCALE</Prop> cap — pass <Prop>minTextPx={'{0}'}</Prop> to switch that off.
      </P>

      <Api slug="counter" />
    </>
  );
}

/* ---------------------------------------------------------- PlayingCard -- */

const RANKS = ["A", "K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3", "2"];

export function PlayingCardPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">PlayingCard</h1>
      <Sec slug="playing-card" />

      <Demo
        title="Sizes"
        description={
          <>
            <Prop>xs</Prop> and <Prop>sm</Prop> keep only the upright index, split across the two halves of the card;{" "}
            <Prop>md</Prop> and <Prop>lg</Prop> add the rotated corner index and the large centre suit. Size comes from
            the prop, never from a breakpoint, so cards scale predictably inside any container.
          </>
        }
        code={`<PlayingCard card="As" size="xs" />
<PlayingCard card="As" size="sm" />
<PlayingCard card="As" size="md" />
<PlayingCard card="As" size="lg" />
<CardBack size="lg" />`}
      >
        <div className="flex items-end gap-4">
          <PlayingCard card="As" size="xs" />
          <PlayingCard card="As" size="sm" />
          <PlayingCard card="As" size="md" />
          <PlayingCard card="As" size="lg" />
          <CardBack size="lg" />
        </div>
      </Demo>

      <Demo
        title="Four colours"
        description={
          <>
            <Prop>fourColor</Prop> draws diamonds blue and clubs green, so a suit is not carried by red-versus-black
            alone — and at <Prop>xs</Prop> there is no room for the suit letter either, so on a small card the hue is the
            only cue there is. Opt-in, because it is not what a physical deck looks like. The accessible name is
            unchanged either way.
          </>
        }
        code={`<PlayingCard card="Ad" fourColor />
<CardRow>{["Ad", "Ac"].map((c, i) => <PlayingCard key={i} card={c} fourColor />)}</CardRow>`}
        previewClassName="p-4"
      >
        <div className="flex flex-col gap-3">
          {[false, true].map((fourColor) => (
            <div key={String(fourColor)} className="flex items-center gap-3">
              <span className="w-20 shrink-0 font-mono text-[11px] text-neutral-400">
                {fourColor ? "fourColor" : "standard"}
              </span>
              {["As", "Ah", "Ad", "Ac"].map((card) => (
                <PlayingCard key={card} card={card} size="md" fourColor={fourColor} />
              ))}
            </div>
          ))}
        </div>
      </Demo>

      <Demo
        title="The deck"
        description={<>Card codes are a rank plus one suit letter: <Prop>s</Prop>, <Prop>h</Prop>, <Prop>d</Prop>, <Prop>c</Prop>. <Prop>null</Prop> is a face-down card.</>}
        code={`<PlayingCard card="10h" size="xs" />`}
        previewClassName="p-4"
      >
        <div className="flex flex-col gap-2">
          {["s", "h", "d", "c"].map((suit) => (
            <div key={suit} className="flex gap-1.5">
              {RANKS.map((rank) => (
                <PlayingCard key={rank + suit} card={rank + suit} size="xs" />
              ))}
            </div>
          ))}
        </div>
      </Demo>

      <Callout tone="warn" title="Card codes are not validated.">
        <Prop>parseCard</Prop> splits the last character off as the suit and trusts the rest, so{" "}
        <Prop>&quot;xyz&quot;</Prop> renders a literal <Prop>z</Prop> and <Prop>&quot;as&quot;</Prop> stays lowercase.
        There is no rank or suit validation and no case normalisation.
      </Callout>

      <Api slug="playing-card" />
    </>
  );
}

/* ------------------------------------------------------------ CardBack -- */

export function CardBackPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">CardBack</h1>
      <Sec slug="card-back" />

      <Demo
        title="Sizes"
        description="Same size scale as PlayingCard, so backs and faces line up in a row."
        code={`<CardBack size="xs" />
<CardBack size="sm" />
<CardBack size="md" />
<CardBack size="lg" />`}
      >
        <div className="flex items-end gap-4">
          {(["xs", "sm", "md", "lg"] as const).map((s) => (
            <CardBack key={s} size={s} />
          ))}
        </div>
      </Demo>

      <Demo
        title="Two cards, as a hand"
        description="Wrap them in a flex row with a gap — that is exactly what CardRow does for null cards."
        code={`<div className="flex gap-2">
  <CardBack size="sm" />
  <CardBack size="sm" />
</div>`}
      >
        <div className="flex gap-2">
          <CardBack size="sm" />
          <CardBack size="sm" />
        </div>
      </Demo>

      <Api slug="card-back" />
    </>
  );
}

/* ------------------------------------------------------------- CardRow -- */

const FAN_HAND = ["3s", "4h", "5d", "6c", "7s", "9h", "10d", "Jc", "Qs", "Kh", "2d", "2c", "2s"];

/**
 * A board card's `flipKey`: the flop's three arrive together on street 3, the turn
 * on 4, the river on 5. The key *is* the moment of the reveal, so a card turns
 * over when it is dealt and not again — an unchanged key leaves the element where
 * it is.
 */
const BOARD_STREET = [3, 3, 3, 4, 5];

/** A hand the way a caller composes one: one child per card, and the size is the card's. */
const handOf = (codes: (string | null)[], size: CardSize = "md", fourColor = false) =>
  codes.map((code, i) => <PlayingCard key={i} card={code} size={size} fourColor={fourColor} />);

export function CardRowPage() {
  const [street, setStreet] = useState(3);
  const [round, setRound] = useState(1);
  const [overlapPx, setOverlapPx] = useState(28);
  const [arc, setArc] = useState(30);
  const [frame, setFrame] = useState(200);
  const cardWidth = CARD_WIDTH.sm;
  const fanWidth = FAN_HAND.length * cardWidth - (FAN_HAND.length - 1) * overlapPx;
  // A hand that has to fit a frame: `fanOverlap` answers with the px to tuck under, and it only
  // asks for more than its own default when the hand would otherwise overflow.
  const fitOverlap = fanOverlap({ count: FAN_HAND.length, cardWidth, fitWidth: frame });
  const fitWidthOut = FAN_HAND.length * cardWidth - (FAN_HAND.length - 1) * fitOverlap;
  const squeezed = fitOverlap > FAN_OVERLAP * cardWidth + 1e-6;
  const hands = [
    SAMPLE.hand,
    ["Qd", "Jc"],
    ["9s", "9d"],
    ["Ah", "Ad"],
  ];
  const hand = hands[(round - 1) % hands.length];

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">CardRow</h1>
      <Sec slug="card-row" />

      <Demo
        title="One component, two arrivals"
        description={
          <>
            The arrangement is the same in every card game; only the entrance differs.{" "}
            <Prop>enter=&quot;deal&quot;</Prop> slides each card in and <Prop>false</Prop> renders the row static. A
            card <em>turning over</em> is not here, because a row does not hold the other side of a card it did not
            draw: the turn is <Prop>PlayingCard</Prop>&apos;s own (<Prop>flipKey</Prop>). The row arranges whatever
            children you give it, so a hand is one child per card and a board is five positions — a{" "}
            <Prop>CardSlot</Prop> where a card has not been dealt. The vocabulary a game uses — hole cards, a board, a
            meld, up-cards — is the caller&apos;s, not the component&apos;s.
          </>
        }
        code={`<CardRow enter="deal">{hand.map((c, i) => <PlayingCard key={i} card={c} size="sm" />)}</CardRow>
<CardRow enter={false}>{hand.map((c, i) => <PlayingCard key={i} card={c} size="sm" />)}</CardRow>
<CardRow enter={false}>
  {board.slice(0, street).map((c, i) =>
    <PlayingCard key={i} card={c} size="lg" flipKey={BOARD_STREET[i]} />)}
  {Array.from({ length: 5 - street }, (_, i) => <CardSlot key={\`slot:\${i}\`} size="lg" />)}
</CardRow>`}
      >
        <div className="flex flex-col items-center gap-4">
          <CardRow enter="deal">{handOf(SAMPLE.hand, "sm")}</CardRow>
          <CardRow enter={false}>{handOf(SAMPLE.hand, "sm")}</CardRow>
          <CardRow enter={false}>
            {SAMPLE.board.slice(0, street).map((code, i) => (
              <PlayingCard key={i} card={code} size="lg" flipKey={BOARD_STREET[i]} />
            ))}
            {Array.from({ length: 5 - street }, (_, i) => (
              <CardSlot key={`slot:${i}`} size="lg" />
            ))}
          </CardRow>
        </div>
      </Demo>
      <Row className="mt-3 justify-center">
        {[0, 3, 4, 5].map((n) => (
          <Btn key={n} onClick={() => setStreet(n)} active={street === n}>
            {n} cards
          </Btn>
        ))}
      </Row>

      <Demo
        title="Positions you hold open"
        description={
          <>
            A board is five positions from the first hand, and the row is exactly as wide as its children — so the
            positions a street has not dealt yet are yours to write. A <Prop>CardSlot</Prop> is one of them: a
            card-sized position with nothing in it, which is how a client lays out the final shape of a game before any
            card exists. A <Prop>null</Prop> is a different thing: a card that is face down.
          </>
        }
        code={`{/* five positions: the cards dealt, then a slot for each one still to come */}
<CardRow>
  {[0, 1, 2, 3, 4].map((i) =>
    i < street
      ? <PlayingCard key={i} card={board[i]} size="lg" />
      : <CardSlot key={i} size="lg" />)}
</CardRow>

{/* or a back for every position still to come */}
<CardRow>
  {[0, 1, 2, 3, 4].map((i) =>
    <PlayingCard key={i} card={i < street ? board[i] : null} size="lg" />)}
</CardRow>`}
      >
        <div className="flex flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-1">
            <span className="font-mono text-[11px] text-neutral-500">a slot for each position still to come</span>
            <CardRow enter={false}>
              {[0, 1, 2, 3, 4].map((i) =>
                i < street ? (
                  <PlayingCard key={i} card={SAMPLE.board[i]} size="lg" />
                ) : (
                  <CardSlot key={i} size="lg" />
                ),
              )}
            </CardRow>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="font-mono text-[11px] text-neutral-500">a back for each position still to come</span>
            <CardRow enter={false}>
              {[0, 1, 2, 3, 4].map((i) => (
                <PlayingCard key={i} card={i < street ? SAMPLE.board[i] : null} size="lg" />
              ))}
            </CardRow>
          </div>
        </div>
      </Demo>

      <Demo
        title="Overlap and arc"
        description={
          <>
            <Prop>overlap</Prop> is a length in px: each card is pulled under the one before it by that
            much, and it replaces the row&apos;s gap. <Prop>arc</Prop> is degrees, spread across the hand —
            each card turns by its share of it about a pivot below the row, so the bottoms stay together
            and the tops come apart. Two props, two questions: how tight the hand is (
            <Prop>overlap</Prop>, which is layout) and how much it is fanned (<Prop>arc</Prop>, which is
            decoration).
          </>
        }
        code={`<CardRow overlap={28} arc={30}>
  {hand.map((c, i) => <PlayingCard key={i} card={c} size="sm" />)}
</CardRow>`}
      >
        <div className="flex flex-col items-center gap-4">
          <Row className="justify-center">
            <Stepper label="overlap" value={overlapPx} min={0} max={36} step={2} onChange={setOverlapPx} />
            <Stepper label="arc" value={arc} min={0} max={60} step={2} onChange={setArc} />
          </Row>
          <CardRow overlap={overlapPx} arc={arc}>
            {handOf(FAN_HAND, "sm")}
          </CardRow>
          <Field label="the row:" value={`13 cards at ${cardWidth}px, ${fanWidth}px wide`} />
        </div>
      </Demo>

      <Demo
        title="A hand that has to fit"
        description={
          <>
            A row is as wide as its children and is never told how wide a card is, so a hand that has to
            fit a frame is arithmetic you do: <Prop>fanOverlap</Prop> takes the count, the card width and
            the frame, and answers with the px to tuck under. Drag the frame the hand is drawn in — while
            it would not fit, the hand takes the overlap it needs and lands exactly frame-wide; past that
            it keeps <Prop>FAN_OVERLAP</Prop> (0.55 of a card) and stops shrinking. Sizing the{" "}
            <em>cards</em> for a frame is a separate question with its own answer,{" "}
            <Prop>cardSizeFor</Prop>.
          </>
        }
        code={`const overlap = fanOverlap({ count: hand.length, cardWidth: CARD_WIDTH.sm, fitWidth: frame });

{/* the frame the hand has to fit; the row is handed the answer and nothing else */}
<div style={{ width: frame, height: 120 }} className="mx-auto flex items-center justify-center rounded-lg border border-dashed border-white/20">
  <CardRow overlap={overlap}>
    {hand.map((c, i) => <PlayingCard key={i} card={c} size="sm" />)}
  </CardRow>
</div>`}
      >
        <div className="flex flex-col items-center gap-4">
          <Stepper label="frame width" value={frame} min={140} max={420} step={10} onChange={setFrame} />
          <div
            className="flex items-center justify-center rounded-lg border border-dashed border-white/20"
            style={{ width: frame, height: 120 }}
          >
            <CardRow overlap={fitOverlap}>{handOf(FAN_HAND, "sm")}</CardRow>
          </div>
          <Field
            label="fanOverlap:"
            value={`${fitOverlap.toFixed(1)}px under each card${
              squeezed ? " (what the frame needs)" : " (the default — the frame has room)"
            } · the hand is ${fitWidthOut.toFixed(0)}px in a ${frame}px frame`}
          />
        </div>
      </Demo>

      <p className="mt-8 max-w-[70ch] text-sm leading-relaxed text-neutral-400">
        <Prop>CardRow</Prop> deals — <Prop>enter=&quot;deal&quot;</Prop> slides a hand in — and turning a
        board over is not the row&apos;s to do: a turn is a card leaving its back for its face, and the row
        never held the back. So the card turns, and the row is handed the children that do it. The two
        components that used to deal cards, named after one game&apos;s word for each, are gone.
      </p>
      <Demo
        title="A hand, dealt"
        description={
          <>
            <Prop>CardRow</Prop> with <Prop>size=&quot;lg&quot;</Prop> and <Prop>enter=&quot;deal&quot;</Prop>.{" "}
            <Prop>enterKey</Prop> re-deals an unchanged hand, because React reuses an element whose key has not
            changed and a reused element never restarts its CSS animation.
          </>
        }
        code={`<CardRow enter="deal" enterKey={round}>{hand.map((c, i) => <PlayingCard key={i} card={c} size="lg" />)}</CardRow>`}
      >
        <div className="flex flex-col items-center gap-4">
          <CardRow enter="deal" enterKey={round}>{handOf(hand, "lg")}</CardRow>
          <Row className="justify-center">
            <Btn onClick={() => setRound((r) => r + 1)}>deal the next hand</Btn>
          </Row>
          <Field label="hand:" value={`${hand.join(" ")}  ·  enterKey=${round}`} />
        </div>
      </Demo>
      <Demo
        title="A board, turned over"
        description={
          <>
            Five positions are written out — a <Prop>PlayingCard</Prop> per dealt card and a{" "}
            <Prop>CardSlot</Prop> for each one still to come — so the cards that <em>arrive</em> are the
            street&apos;s. <Prop>flipKey</Prop> names the street each one belongs to: the flop turns over together, the
            turn and the river each on their own, and a card whose key has not changed does not turn again. The turn is
            one way — back to face.
          </>
        }
        code={`<CardRow enter={false}>
  {board.slice(0, street).map((c, i) =>
    <PlayingCard key={i} card={c} size="lg" flipKey={BOARD_STREET[i]} />)}
  {Array.from({ length: 5 - street }, (_, i) => <CardSlot key={\`slot:\${i}\`} size="lg" />)}
</CardRow>`}
      >
        <div className="flex flex-col items-center gap-4">
          <CardRow enter={false}>
            {SAMPLE.board.slice(0, street).map((code, i) => (
              <PlayingCard key={i} card={code} size="lg" flipKey={BOARD_STREET[i]} />
            ))}
            {Array.from({ length: 5 - street }, (_, i) => (
              <CardSlot key={`slot:${i}`} size="lg" />
            ))}
          </CardRow>
          <Row className="justify-center">
            {[0, 3, 4, 5].map((n) => (
              <Btn key={n} onClick={() => setStreet(n)} active={street === n}>
                {n} cards
              </Btn>
            ))}
          </Row>
        </div>
      </Demo>
      <Api slug="card-row" />
    </>
  );
}

/* ------------------------------------------------------------ CardSlot -- */

export function CardSlotPage() {
  const [dealt, setDealt] = useState(1);
  const board = ["Ah", "Kd", "7c"];

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">CardSlot</h1>
      <Sec slug="card-slot" />

      <Demo
        title="A position before a card exists"
        description={
          <>
            Each slot reserves the room a card of its size will take and draws a dashed outline while it is empty, so a
            game&apos;s final shape can be laid out before anything is dealt. Put a <Prop>PlayingCard</Prop> (or
            anything else) in it once there is one.
          </>
        }
        code={`<CardSlot size="md" label="goal, not dealt">
  {card ? <PlayingCard card={card} size="md" /> : null}
</CardSlot>`}
      >
        <div className="flex flex-col items-center gap-5">
          <div className="flex items-end gap-3">
            {board.map((card, i) => (
              <CardSlot key={card} size="md" label={`position ${i + 1}, not dealt`}>
                {i < dealt ? <PlayingCard card={card} size="md" /> : null}
              </CardSlot>
            ))}
          </div>
          <Row className="justify-center">
            {[0, 1, 2, 3].map((n) => (
              <Btn key={n} onClick={() => setDealt(n)} active={dealt === n}>
                {n} dealt
              </Btn>
            ))}
          </Row>
        </div>
      </Demo>

      <Demo
        title="A highlight on the position that matters"
        description={
          <>
            The slot takes a <Prop>className</Prop>, so a game can point at the one position under attention — here a
            solid gold border and the turn glow. An empty slot announces itself for screen readers; once it holds a
            card it is only a frame, so the card keeps its own accessible name.
          </>
        }
        code={`<CardSlot size="lg" className="border-solid border-gold animate-turn-glow" />`}
      >
        <div className="flex items-end gap-4">
          <CardSlot size="lg" />
          <CardSlot size="lg" className="border-solid border-gold animate-turn-glow" />
          <CardSlot size="lg">
            <PlayingCard card="Qc" size="lg" />
          </CardSlot>
        </div>
      </Demo>

      <Api slug="card-slot" />
    </>
  );
}

/* -------------------------------------------------------------- FitBox -- */

function UseFitBoxDemo() {
  const { outerRef, design } = useFitBox({ designWidth: 1200, designHeight: 900 });
  return (
    <div ref={outerRef} className="relative h-[220px] w-full">
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        <Field label="design:" value={`${design.width}×${design.height}`} />
        <Field label="scale:" value={design.scale.toFixed(2)} />
      </div>
    </div>
  );
}

export function FitBoxPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">FitBox</h1>
      <Sec slug="fit-box" />

      <Demo
        title="Contents are called, not mounted"
        description={
          <>
            The children are <strong>called</strong> with the design box that was settled on —{" "}
            <Prop>{`{ width, height, scale }`}</Prop> — rather than mounted as a component. That keeps the contents a
            function of the live geometry instead of a new component type on every render, which is what makes the
            auto-shrink and the scaling reusable by anything.
          </>
        }
        previewClassName="p-0 overflow-hidden"
        code={`<FitBox designWidth={1200} designHeight={900}>
  {({ width, height, scale }) => (
    <div style={{ position: "absolute", inset: 0 }}>
      laid out in a {width}×{height} box, drawn at {scale.toFixed(2)}×
    </div>
  )}
</FitBox>`}
      >
        <div className="h-[360px] w-full">
          <FitBox designWidth={1200} designHeight={900}>
            {({ width, height, scale }) => (
              <div className="absolute inset-0 rounded-xl border border-gold/40 bg-white/[0.02]">
                <span className="absolute left-4 top-4 font-mono text-[11px] text-neutral-400">
                  {`${width}×${height} @ ${scale.toFixed(2)}×`}
                </span>
                <div className="absolute left-4 top-4 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded bg-gold/20" />
                <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/30" />
                <div className="absolute bottom-4 right-4 rounded bg-gold/20 px-3 py-2 font-mono text-[11px] text-neutral-200">
                  fixed coordinates, scaled
                </div>
              </div>
            )}
          </FitBox>
        </div>
      </Demo>

      <H2>useFitBox</H2>
      <P>
        <Prop>FitBox</Prop> is <Prop>useFitBox</Prop> plus a wrapper element. Reach for the hook directly when you need
        the design box without the element — e.g. to measure a container you already render, or to hand the geometry to
        something else. It returns a ref to attach and the <Prop>design</Prop> box; before the container is measured it
        reports the requested design size at a scale of 1.
      </P>
      <Demo
        title="The hook on its own"
        description="Resize the preview by resizing the window — the scale follows the container."
        previewClassName="p-0 overflow-hidden"
        code={`const { outerRef, design } = useFitBox({ designWidth: 1200, designHeight: 900 });

return <div ref={outerRef} className="h-[220px] w-full">{/* … */}</div>;`}
      >
        <UseFitBoxDemo />
      </Demo>

      <Api slug="fit-box" />
    </>
  );
}
