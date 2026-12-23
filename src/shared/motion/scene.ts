/**
 * Rhythm of a sticky scene, in screens of scrolling: every panel rests, then the
 * next one wipes over it. Shared by The Harvest and Latest News.
 */
export function wipeScene(rest: number, wipe = 1) {
  return {
    rest,
    wipe,
    /** Length of the whole scene. */
    screens: (panels: number) => panels * rest + (panels - 1) * wipe,
    /** Where panel `i` (from the second on) starts to open. */
    wipeStart: (i: number) => i * rest + (i - 1) * wipe,
    /** Where panel `i` is fully open, halfway through its rest. */
    openAt: (i: number) => i * (rest + wipe) + rest / 2,
    /** The panel that fills most of the screen at `at`, and how far (0..1) its own stretch has run. */
    activeAt(at: number, panels: number) {
      const middle = (i: number) => i * (rest + wipe) - wipe / 2;
      const index = Math.min(panels - 1, Math.max(0, Math.floor((at + wipe / 2) / (rest + wipe))));
      const from = index === 0 ? 0 : middle(index);
      const to = index === panels - 1 ? this.screens(panels) : middle(index + 1);
      return { index, progress: Math.min(1, Math.max(0, (at - from) / (to - from))) };
    },
  };
}

/** A wipe starts and stops softly, so it grows out of the rest before it instead of kicking in. */
export const WIPE_EASE = "sine.inOut";
