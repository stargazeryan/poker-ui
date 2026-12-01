/**
 * Pure ellipse geometry for the card table. No game rules, no React.
 *
 * Everything is derived from one parametric ellipse:
 *
 *   x(θ) = cx + rx·cos θ
 *   y(θ) = cy + ry·sin θ
 *
 * with θ in degrees. Screen coordinates (y grows downward), so θ = 90° is the
 * point directly BELOW the centre.
 *
 * Seat 0 sits at `startAngle` (default 90° = directly below the centre) and
 * every following seat advances by `360 / seatCount`, so any count from 2 to 10
 * spreads evenly. Any concentric ring uses the same formula at a smaller radius.
 */

export interface Point {
  x: number;
  y: number;
}

/** Normalise a seat count to a positive integer. Exported for `frames.ts`, which counts frames the same way. */
export function normCount(count: number): number {
  const n = Math.floor(count);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

/** Wrap an angle in degrees into [0, 360). Exported for `frames.ts`, which wraps its ring angles the same way. */
export function wrapDegrees(angle: number): number {
  return ((angle % 360) + 360) % 360;
}

/**
 * Ring angle (degrees) of seat `index`, evenly divided around 360°, returned
 * wrapped into [0, 360) — seat 5 of 6 is 30°, not 390°. `ellipsePoint` is
 * periodic, so the wrapped and unwrapped angle place the seat at the same point;
 * wrapping only makes the number canonical for readouts and comparisons.
 */
export function seatAngle(index: number, seatCount: number, startAngle = 90): number {
  const n = normCount(seatCount);
  return wrapDegrees(startAngle + (index * 360) / n);
}

/** Point on the ellipse at `angleDeg` (degrees; 90° = below the centre). */
export function ellipsePoint(cx: number, cy: number, rx: number, ry: number, angleDeg: number): Point {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + rx * Math.cos(rad), y: cy + ry * Math.sin(rad) };
}

/**
 * `count` evenly spaced points on an ellipse, starting at `startAngle`
 * (default 90° = directly below the centre). Handy for seat rings and any
 * other concentric ring: pass the radii, get the points.
 */
export function ringPoints(
  count: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startAngle = 90,
): Point[] {
  const n = normCount(count);
  return Array.from({ length: n }, (_, i) => ellipsePoint(cx, cy, rx, ry, seatAngle(i, n, startAngle)));
}
