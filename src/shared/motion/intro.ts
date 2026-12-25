/**
 * Opening animations wait until the loader starts to lift, so they play in
 * view instead of behind it. It stays open afterwards, so ordinary navigation
 * never waits; only going to home, a menu page or the other language closes it
 * again for the loader (Loader.tsx).
 */
type Waiter = (lead: number) => void;

let open = false;
let waiters: Waiter[] = [];

export const isIntroOpen = () => open;

/**
 * Runs `cb` when the loader starts to lift, or right away if it already has.
 * `lead` is how many seconds the page stays mostly covered from that moment.
 * Returns a function that cancels a pending callback.
 */
export function whenIntroOpen(cb: Waiter) {
  if (open) {
    cb(0);
    return () => {};
  }
  waiters.push(cb);
  return () => {
    waiters = waiters.filter((w) => w !== cb);
  };
}

/** The loader covers the page again: what opens next waits for the next openIntro(). */
export function closeIntro() {
  open = false;
}

export function openIntro(lead = 0) {
  if (open) return;
  open = true;
  const pending = waiters;
  waiters = [];
  pending.forEach((cb) => cb(lead));
}
