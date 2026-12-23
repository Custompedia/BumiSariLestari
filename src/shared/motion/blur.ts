import type { gsap } from "./gsap";

/** Out of focus and gone, or sharp: the two ends of the soft change between the parts of a scene. */
export const BLURRED = { opacity: 0, filter: "blur(8px)" } as const;
export const SHARP = { opacity: 1, filter: "blur(0px)" } as const;

type Target = Element | string | null;

/**
 * Moves something to another place in a scrubbed scene: `from` melts away where
 * it is, then `to`, the same thing in its new spot, comes into focus.
 */
export function blurSwap(tl: gsap.core.Timeline, from: Target, to: Target, at: number, duration: number) {
  tl.fromTo(from, SHARP, { ...BLURRED, duration, immediateRender: false }, at);
  tl.fromTo(to, BLURRED, { ...SHARP, duration }, at + duration * 0.7);
}
