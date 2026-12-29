import { useMemo, type ReactNode } from "react";
import { cn } from "../cn";
import {
  DEFAULT_FELT_GAP,
  DEFAULT_RAIL_INSET_X_RATIO,
  DEFAULT_RAIL_INSET_Y_RATIO,
  DEFAULT_SEAT_H,
  DEFAULT_SEAT_GAP,
  DEFAULT_SEAT_OFFSET,
  DEFAULT_SEAT_W,
  DESIGN_H,
  DESIGN_W,
  layoutTable,
  type Box,
  type Layout,
} from "../layout";
import type { SeatPlacement, TableShape } from "../surface";
import { FitBox, type DesignBox } from "./FitBox";
import { TableGlow, TableRim, TableSurface } from "./TableSurface";

/** Geometry CardTable laid a seat frame out for, handed to `renderSeat`. */
export interface SeatBox {
  index: number;
  /** Centre of the frame, in design space. */
  x: number;
  y: number;
  /** Frame size the ring was laid out for (≤ `seatWidth`/`seatHeight`). */
  width: number;
  height: number;
}

/** What `renderOverlay` is handed: the design box, and the layout inside it. */
export interface TableOverlayGeometry {
  /** Design box the overlay is scaled with. */
  designWidth: number;
  designHeight: number;
  /** Everything `layoutTable` computed — centres, frame size, the surface, every ring box. */
  layout: Layout;
}

/**
 * An outline drawn on the surface — a betting line, a muck ring.
 *
 * Pairs with `slots`: on a ring table, a slot at `radius: r` sits exactly on
 * the ring of radius `r`, at its seat's angle, so a declared line and the
 * content on it can never disagree.
 */
export interface TableRing {
  /** Name for this ring, used for the `data-ring` attribute and to find it again. */
  id: string;
  /** Radius as a fraction of the surface: 0 at the centre, 1 at the rail. */
  radius: number;
  className?: string;
}

/**
 * Per-seat content between the centre and the seat — a chip stack, a bet pill,
 * a "current bid" bubble. The table places whatever `render` returns on the
 * line from the centre toward that seat.
 *
 * Pairs with `rings`: on a ring table, `radius: r` puts this slot exactly on
 * the ring of radius `r` at that seat's angle. (On `row` / `perimeter`
 * placements there is no ellipse, so it is `r` of the way to the seat point.)
 *
 * Slots live on the felt — `radius` is clamped to the surface (1 = the rail).
 * The seat frame itself is not a slot: it is `renderSeat`, on the ring outside
 * the rail, in the interactive layer.
 */
export interface TableSlot {
  /** Name for this slot, used for the `data-slot` attribute. */
  id: string;
  /** Distance out toward the seat, as a fraction of the seat's own distance. */
  radius: number;
  /** Content for seat `index`. Return `null` to skip that seat. */
  render: (index: number) => ReactNode;
}

/**
 * How a seat's content is chosen, keyed by the seat's slot index:
 *
 * - a function `(index, box) => node` — also handed the laid-out `box`;
 * - a record `{ [index]: node }` — declarative, no callback; a missing key
 *   renders nothing at that position.
 */
export type RenderSeat = ((index: number, box: SeatBox) => ReactNode) | Partial<Record<number, ReactNode>>;

export interface CardTableProps {
  /**
   * Number of seat positions. Default 6. No upper limit: frames shrink until
   * `seatGap` holds; past ~16 they hit the 50% shrink floor and may overlap.
   */
  seatCount?: number;
  /**
   * Seat content, keyed by slot index — the only way to render a seat.
   *
   * - `(index, box) => node`: `box` is the seat's centre plus the frame size
   *   the ring laid out (after auto-shrink);
   * - `{ [index]: node }`: declarative; a missing key renders nothing.
   *
   * ```tsx
   * renderSeat={(i, box) => <Seat width={box.width} height={box.height} isActive={me === i} />}
   * renderSeat={{ 0: <Seat isActive header="You" /> }}
   * ```
   *
   * The table positions each seat on its point, whatever size you return. It
   * never says what a seat *is* — no `isYou`, no active/winner flag; those are
   * yours to pass to `<Seat>`.
   */
  renderSeat?: RenderSeat;
  /**
   * Angle of seat 0, in degrees. Default 90° = directly below the centre.
   * Seats advance by `360 / seatCount` from there (on a rectangle: along the
   * perimeter from the bottom edge's centre).
   */
  startAngle?: number;
  /**
   * Boundary to draw. Default `"ellipse"`.
   * - `"ellipse"` — round table.
   * - `"rect"` — rounded rectangle (`cornerRadius`).
   * - `"none"` — no rail or felt; seats lay out on the bare design box.
   *
   * Surface only — what the table is for is the caller's business.
   */
  shape?: TableShape;
  /** Corner radius of a `rect` table, in design-space px. Default 45% of the short half-extent. */
  cornerRadius?: number;
  /**
   * Where the seats go. Default: `"ring"` on an ellipse, `"perimeter"` on a
   * rectangle, `"row"` with `shape="none"`. For anything else, compose
   * `<FitBox>` + `frames.ts` yourself — `DealerTable` is exactly that.
   */
  seatPlacement?: SeatPlacement;
  /**
   * Paint rail, felt and rim. Default `true` — except with `shape="none"`,
   * where it defaults to `false` (pass `true` explicitly for a full-bleed
   * backdrop). `false` leaves just the seats and the geometry.
   */
  surface?: boolean;
  /**
   * Decoration drawn on the felt, e.g. `<span>♠♥♦♣</span>`. Default none.
   * Needs a felt: not drawn when `surface={false}`.
   */
  watermark?: ReactNode;
  /** Extra classes for the rail, to restyle or replace it. */
  railClassName?: string;
  /** Extra classes for the felt. */
  feltClassName?: string;
  /**
   * Outlines on the surface, e.g. a betting line. `radius` is a fraction of the
   * surface; a `slots` entry with the same `radius` lands on this ring, per
   * seat. Default none.
   */
  rings?: TableRing[];
  /**
   * Per-seat content on the felt between the centre and the seat — chips, a bet
   * pill — at `radius` (on a ring table the same number as a `rings` entry puts
   * it on that ring). `radius` is clamped to the surface: 1 = the rail, so a
   * slot never lands on the seat frame — that is `renderSeat`, on the ring
   * outside the rail. This layer is `pointer-events-none`. Default none.
   *
   * Content that should move with the seat belongs inside it —
   * `<Seat below={<ChipStack … />} />` in `renderSeat` — not in a slot.
   */
  slots?: TableSlot[];
  /** Optional content in the middle of the table (cards, a counter, anything). */
  center?: ReactNode;
  /** Ambient spotlight + felt sheen. Default true. */
  ambient?: boolean;
  /**
   * Edge glow hugging the rail, drawn behind the seats. Default false.
   * This is where `glow={isMyTurn}` belongs — a halo in `renderOverlay` would
   * sit above the seat frames. Also drawn with `surface={false}`.
   */
  glow?: boolean;
  /**
   * Content above the seats — celebrations, annotations — called with the
   * laid-out geometry so it can be positioned on the real surface.
   * `pointer-events-none`. Not for the edge glow: use `glow`.
   *
   * ```tsx
   * renderOverlay={() => (won ? <Confetti /> : null)}
   * renderOverlay={({ layout }) => <div style={layout.boxes.felt}>Muck</div>}
   * ```
   */
  renderOverlay?: (geometry: TableOverlayGeometry) => ReactNode;
  /**
   * Layout hint for the seat frame size: it sizes the ring and drives the
   * auto-shrink, and reaches your seats only via `box`. How big a seat is
   * actually drawn is `renderSeat`'s call. Default 160.
   */
  seatWidth?: number;
  /** Same role as `seatWidth`. Default 176. */
  seatHeight?: number;
  /**
   * Offset from the seat's flush position at the felt edge, in design-space px.
   * Positive moves seats outward; negative moves them inward. Default 6.
   */
  seatOffset?: number;
  /**
   * Minimum clearance between neighbouring seat frames, in design px. Frames
   * shrink uniformly (floor 50%) until it holds; `0` disables. Default 24.
   */
  seatGap?: number;
  /** Design-space width. Default 1200. */
  designWidth?: number;
  /** Design-space height. Default 900. */
  designHeight?: number;
  /** Rail inset as a fraction of the design width. Default 164/1200. */
  railInsetXRatio?: number;
  /** Rail inset as a fraction of the design height. Default 196/900. */
  railInsetYRatio?: number;
  /** Felt inset from the rail, in design-space px. Default 11. */
  feltGap?: number;
  /**
   * How the design box fits the container.
   * - `"design"` (default): scale the fixed design box to fit — keeps
   *   proportions, letterboxes the rest.
   * - `"container"`: derive the design width from the container's aspect ratio
   *   (clamped 0.5–2.5) so the table fills it — for phone portrait.
   */
  fit?: "design" | "container";
  /**
   * How far a larger container may enlarge the table. Default `1`: the design
   * box is a maximum. `maxScale={Infinity}` fills the container at any size.
   */
  maxScale?: number;
  /** Extra classes for the outer wrapper. */
  className?: string;
}

/*
 * Every ellipse, rectangle and inset comes from `layoutTable` as a box, so this
 * component computes no geometry of its own.
 *
 * Explicit top/right/bottom/left rather than the `inset` shorthand: it is what
 * every browser and CSSOM implementation (incl. jsdom) agrees on.
 */
const px = (b: Box) => ({
  top: `${b.top}px`,
  right: `${b.right}px`,
  bottom: `${b.bottom}px`,
  left: `${b.left}px`,
});

/**
 * A responsive card table: a surface, a seat ring, and slots for whatever you
 * want on top. It lays out and it draws. It holds no opinion about the game —
 * not whose turn it is, not who won, not which seat is yours, and not whether
 * there is a betting line, because two of those are the caller's and one of them
 * belongs to one game.
 */
export function CardTable(props: CardTableProps) {
  const { designWidth = DESIGN_W, designHeight = DESIGN_H, fit = "design", maxScale, className } = props;
  return (
    <FitBox designWidth={designWidth} designHeight={designHeight} fit={fit} maxScale={maxScale} className={className}>
      {(design) => <Table {...props} design={design} />}
    </FitBox>
  );
}

function Table({
  design,
  seatCount = 6,
  renderSeat,
  startAngle = 90,
  shape = "ellipse",
  cornerRadius,
  seatPlacement,
  // `shape` is destructured above, so the default can read it: no boundary
  // means nothing to paint. Declaring `surface` before `shape` would break this.
  surface = shape !== "none",
  watermark,
  railClassName,
  feltClassName,
  rings,
  slots,
  center,
  ambient = true,
  glow = false,
  renderOverlay,
  seatWidth = DEFAULT_SEAT_W,
  seatHeight = DEFAULT_SEAT_H,
  seatOffset = DEFAULT_SEAT_OFFSET,
  seatGap = DEFAULT_SEAT_GAP,
  railInsetXRatio = DEFAULT_RAIL_INSET_X_RATIO,
  railInsetYRatio = DEFAULT_RAIL_INSET_Y_RATIO,
  feltGap = DEFAULT_FELT_GAP,
}: CardTableProps & { design: DesignBox }) {
  const requested = Math.floor(seatCount);
  const count = Number.isFinite(requested) ? Math.max(1, requested) : 1;

  /*
   * Memoised on the values the layout reads.
   *
   * `layoutTable` does not compute a layout, it *searches* for one: it re-runs
   * the whole arrangement at each of up to 51 shrink steps, and each step is an
   * O(n²) sweep of every frame pair (a 16-seat ring is 6,120 of them). Rebuilding
   * that on every render made a table's cost a function of how often its parent
   * re-rendered — a countdown, a hover, a keystroke anywhere above it.
   */
  const layout = useMemo(
    () =>
      layoutTable({
        count,
        designWidth: design.width,
        designHeight: design.height,
        railInsetXRatio,
        railInsetYRatio,
        feltGap,
        seatWidth,
        seatHeight,
        seatOffset,
        seatGap,
        startAngle,
        shape,
        cornerRadius,
        seatPlacement,
      }),
    [
      count,
      design.width,
      design.height,
      railInsetXRatio,
      railInsetYRatio,
      feltGap,
      seatWidth,
      seatHeight,
      seatOffset,
      seatGap,
      startAngle,
      shape,
      cornerRadius,
      seatPlacement,
    ],
  );

  const { seatW, seatH } = layout;

  return (
    <>
      {surface && (
        <TableSurface
          layout={layout}
          watermark={watermark}
          ambient={ambient}
          glow={glow}
          railClassName={railClassName}
          feltClassName={feltClassName}
        />
      )}

      {/*
       * No rail and no felt were asked for, but the glow is the one decoration
       * that needs nothing drawn under it: `glow={isMyTurn}` means the same
       * thing on a bare table as on a felted one (see `TableGlow`).
       */}
      {glow && !surface && <TableGlow layout={layout} />}

      {/* caller-declared outlines: a betting line, a muck ring, a target zone */}
      {rings?.map((ring) => (
        <div
          key={ring.id}
          data-ring={ring.id}
          data-part="ring"
          className={cn("absolute border-2 border-line shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)]", ring.className)}
          style={{ borderRadius: layout.ringRadius(ring.radius), ...px(layout.ringBox(ring.radius)) }}
          aria-hidden="true"
        />
      ))}

      {/* center slot (optional) */}
      {center !== undefined && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center">{center}</div>
      )}

      {/* seats */}
      <div className="absolute inset-0 z-20">
        {/*
         * The table positions, it does not size: the wrapper sits ON the seat
         * point and translate(-50%, -50%) centres whatever renderSeat returns,
         * whatever its dimensions. The laid-out frame size travels only through
         * `box`, so a Seat never reads it from a hidden channel.
         */}
        {layout.seats.map(({ index, x, y }) => {
          const box: SeatBox = { index, x, y, width: seatW, height: seatH };
          const content = typeof renderSeat === "function" ? renderSeat(index, box) : (renderSeat?.[index] ?? null);
          if (content === null || content === undefined) return null;
          return (
            <div
              key={index}
              data-part="seat"
              data-seat={index}
              className="absolute"
              style={{ left: `${x}px`, top: `${y}px`, transform: "translate(-50%, -50%)" }}
            >
              {content}
            </div>
          );
        })}
      </div>

      {/* caller-declared slots: one piece of content per seat, out toward it */}
      {slots?.map((slot) => (
        <div key={slot.id} data-slot={slot.id} data-part="slot" className="pointer-events-none absolute inset-0 z-20">
          {layout.seats.map(({ index }) => {
            const content = slot.render(index);
            if (content === null || content === undefined) return null;
            const point = layout.slotPoint(index, slot.radius);
            return (
              <div
                key={index}
                data-slot-index={index}
                className="absolute"
                style={{ left: `${point.x}px`, top: `${point.y}px`, transform: "translate(-50%, -50%)" }}
              >
                {content}
              </div>
            );
          })}
        </div>
      ))}

      {/* caller-drawn overlay: edge effects, celebrations, annotations */}
      {renderOverlay !== undefined && (
        <div data-part="overlay" className="pointer-events-none absolute inset-0 z-30">
          {renderOverlay({ designWidth: design.width, designHeight: design.height, layout })}
        </div>
      )}

      {/* outer rim highlight */}
      {surface && <TableRim layout={layout} />}
    </>
  );
}
