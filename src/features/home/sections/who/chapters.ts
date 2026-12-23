/** The sticky card scene, in timeline units: one card per unit, plus a beat before the first and after the last. */
export const CHAPTERS_TRIGGER = "who-chapters";
export const LEAD_IN = 0.35;
export const RISE = 0.85;
const HOLD = 0.35;

/** Screens of scrolling per timeline unit. */
export const PER_UNIT = 0.6;

export const sceneLength = (cards: number) => LEAD_IN + (cards - 1) + RISE + HOLD;

/** Scene progress (0..1) at which card `i` has just settled. */
export const settledAt = (i: number, cards: number) => (LEAD_IN + i + RISE + 0.05) / sceneLength(cards);

/** The card on top at `progress` (0..1), or -1 before the first one is halfway up. */
export const activeAt = (progress: number, cards: number) =>
  Math.min(cards - 1, Math.floor(progress * sceneLength(cards) - LEAD_IN - RISE / 2));
