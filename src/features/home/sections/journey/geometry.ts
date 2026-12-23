/**
 * The route line through the four stage cards. Pure geometry in pixels,
 * measured from the top left corner of section 05 (see Route.tsx).
 */
export type Point = readonly [x: number, y: number];
export type Box = { x: number; y: number; w: number; h: number };

/** Where the line runs inside a card, as shares of its width and height. */
type Lanes = { left: number; right: number; upper: number; lower: number };
/** Wide cards: around the title and the icon, with the text to the right of the line. */
export const WIDE: Lanes = { left: 0.16, right: 0.68, upper: 0.17, lower: 0.74 };
/** Narrow cards: a loop around the icon, then down the right edge beside the words. */
export const NARROW: Lanes = { left: 0.12, right: 0.93, upper: 0.165, lower: 0.395 };

const GAP = 14;

/** Corner points from `start` through every card. In the last card the line stops at the icon, `GAP` px short of it. */
export function cardPoints(start: Point, cards: readonly Box[], icon: Box, wide: boolean): Point[] {
  const lane = wide ? WIDE : NARROW;
  const points: Point[] = [start];
  // wide cards are entered on the left, narrow ones on the right
  const entry = (c: Box) => c.x + c.w * (wide ? lane.left : lane.right);
  const across = (c: Box) => c.x + c.w * (wide ? lane.right : lane.left);
  const turn = (start[1] + cards[0].y) / 2;
  points.push([start[0], turn], [entry(cards[0]), turn]);
  cards.forEach((c, i) => {
    const upper = c.y + c.h * lane.upper;
    const lower = c.y + c.h * lane.lower;
    points.push([entry(c), upper], [across(c), upper]);
    if (i < cards.length - 1) return void points.push([across(c), lower], [entry(c), lower]);
    const level = icon.y + icon.h / 2;
    points.push([across(c), level], [wide ? icon.x + icon.w + GAP : icon.x - GAP, level]);
  });
  return points;
}

const f = (n: number) => String(Math.round(n * 10) / 10);

/** Straight segments with round corners. A corner never takes more than half of the shorter side next to it. */
export function roundedPath(points: readonly Point[], radius: number) {
  const [first, ...rest] = points;
  let d = `M${f(first[0])} ${f(first[1])}`;
  rest.forEach((p, i) => {
    const next = rest[i + 1];
    if (!next) return void (d += `L${f(p[0])} ${f(p[1])}`);
    const prev = points[i];
    const before = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    const after = Math.hypot(next[0] - p[0], next[1] - p[1]);
    const r = Math.min(radius, before / 2, after / 2);
    if (r < 0.5) return void (d += `L${f(p[0])} ${f(p[1])}`);
    const from = [p[0] - ((p[0] - prev[0]) / before) * r, p[1] - ((p[1] - prev[1]) / before) * r];
    const to = [p[0] + ((next[0] - p[0]) / after) * r, p[1] + ((next[1] - p[1]) / after) * r];
    d += `L${f(from[0])} ${f(from[1])}Q${f(p[0])} ${f(p[1])} ${f(to[0])} ${f(to[1])}`;
  });
  return d;
}

/**
 * How much of the line is drawn when the pen should be at height `y`. `heights`
 * are the heights of evenly spaced samples along it. Half of the measure is
 * the height, half the distance travelled: on height alone the pen would jump
 * across the level stretches.
 */
export function drawnAt(heights: readonly number[], y: number) {
  const n = heights.length - 1;
  const top = heights[0];
  const span = heights[n] - top;
  const reach = (i: number) => (heights[i] - top + (span * i) / n) / 2;
  const target = y - top;
  if (target <= 0) return 0;
  if (target >= span) return 1;
  let i = 1;
  while (reach(i) < target) i++;
  const a = reach(i - 1);
  return (i - 1 + (target - a) / (reach(i) - a)) / n;
}
