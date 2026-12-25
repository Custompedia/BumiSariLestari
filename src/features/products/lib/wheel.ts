/**
 * The wheel of flagship products (sections/Flagship): products stand on the
 * rim of a hill and pass its top one after another, without end.
 */

/** Degrees between two products on the rim. */
export const WHEEL_STEP = 19;

/** Screens of scrolling each product stays for. */
export const WHEEL_SCREENS = 0.42;

/** Turns that are not the shortest way round become the shortest: 6 of 7 is -1. */
const wrap = (d: number, count: number) => ((((d + count / 2) % count) + count) % count) - count / 2;

/** Slows down at every product, so each one rests at the top for a moment. */
export const settle = (p: number) => p - (Math.sin(p * Math.PI * 2) / (Math.PI * 2)) * 0.75;

/** Where product `i` of `count` stands when product `at` is on top. */
export function wheelPlace(i: number, at: number, count: number) {
  const d = wrap(i - at, count);
  const far = Math.abs(d);
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return {
    angle: round(d * WHEEL_STEP),
    scale: round(1 - 0.38 * Math.min(far, 1) - 0.07 * Math.min(Math.max(far - 1, 0), 2)),
    /** Gone before the place where it changes sides. */
    opacity: count === 1 ? 1 : round(Math.min(1, Math.max(0, (count / 2 - 0.3 - far) / 0.5))),
  };
}

/** The product on top. */
export const wheelTop = (at: number, count: number) => ((Math.round(at) % count) + count) % count;
