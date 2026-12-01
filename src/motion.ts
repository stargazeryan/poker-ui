/**
 * Animation timing, in one place.
 *
 * These were magic numbers inside three components. They are kept short on
 * purpose: the on-by-default animations are game feel, and a consumer who wants
 * a different tempo turns them off rather than tuning them.
 *
 * The names are deliberately neutral, after the mechanism rather than the game:
 * a staggered entrance for a row of cards is the same in every card game. The
 * poker-sounding names these two used to have are gone.
 */

/** How long a counter takes to count from one value to the next, in ms. */
export const COUNT_UP_MS = 500;

/** Stagger between the cards of one row arriving, in ms. */
export const STAGGER_MS = 100;

/* ------------------------------------------------------------ frame loop -- */

/**
 * One animation loop for every subscriber on the page.
 *
 * Each component that animates used to own its loop, so a settlement animating
 * nine counters ran nine frame callbacks, nine updates per frame and nine
 * render passes. A handler now subscribes to this shared loop and returns
 * `false` when it is done, and the loop stops when the last one has: the ninth
 * subscriber costs a little arithmetic, not a frame rate.
 */
export type FrameHandler = (now: number) => boolean;

const handlers = new Set<FrameHandler>();
let handle = 0;

function pump(now: number) {
  // A handler can unsubscribe itself (or another) mid-frame, so iterate a copy.
  for (const handler of [...handlers]) {
    if (!handler(now)) handlers.delete(handler);
  }
  // The old handle stays non-zero across the pass on purpose: a handler that
  // subscribes during one does not start a second loop here.
  handle = handlers.size > 0 ? requestAnimationFrame(pump) : 0;
}

/** Run `handler` on every animation frame until it returns `false`. */
export function onFrame(handler: FrameHandler): () => void {
  // "Is the loop running?" is asked of the *subscribers*, not of `handle`. A
  // handle can outlive its callback — a component that unmounts mid-animation,
  // a backgrounded tab whose frames are dropped, a test that swaps rAF out —
  // and a loop that never arrives must not leave the next subscriber thinking
  // one is already on its way.
  const idle = handlers.size === 0;
  handlers.add(handler);
  if (idle) {
    if (handle !== 0) cancelAnimationFrame(handle);
    handle = requestAnimationFrame(pump);
  }
  return () => {
    handlers.delete(handler);
  };
}
