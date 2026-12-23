import { describe, expect, it } from "vitest";
import { cardPoints, drawnAt, roundedPath, WIDE, type Box } from "./geometry";

const cards: Box[] = [
  { x: 50, y: 300, w: 1000, h: 600 },
  { x: 50, y: 960, w: 1000, h: 600 },
];

const icon: Box = { x: 500, y: 1200, w: 100, h: 100 };

describe("cardPoints", () => {
  it.each([
    ["wide", true, 614],
    ["narrow", false, 486],
  ])("only turns at right angles, never climbs and stops beside the last icon (%s)", (_, wide, stop) => {
    const points = cardPoints([500, 200], cards, icon, wide);
    points.slice(1).forEach((p, i) => {
      const [dx, dy] = [p[0] - points[i][0], p[1] - points[i][1]];
      expect(dx === 0 || dy === 0).toBe(true);
      expect(dy).toBeGreaterThanOrEqual(0);
    });
    expect(points.at(-1)).toEqual([stop, 1250]);
  });
  it("leaves the first card where it enters the next", () => {
    const points = cardPoints([500, 200], cards, icon, true);
    const x = points.filter(([, y]) => y > 700 && y < 1100).map((p) => p[0]);
    expect(x).toContain(50 + 1000 * WIDE.left);
  });
});

describe("roundedPath", () => {
  it("rounds the corner between two sides", () => {
    expect(roundedPath([[0, 0], [100, 0], [100, 80]], 20)).toBe("M0 0L80 0Q100 0 100 20L100 80");
  });
  it("shrinks the corner when a side is short", () => {
    expect(roundedPath([[0, 0], [20, 0], [20, 80]], 40)).toBe("M0 0L10 0Q20 0 20 10L20 80");
  });
});

describe("drawnAt", () => {
  // down, level, down
  const heights = [100, 200, 200, 200, 300];
  it("starts empty and ends full", () => {
    expect(drawnAt(heights, 50)).toBe(0);
    expect(drawnAt(heights, 300)).toBe(1);
    expect(drawnAt(heights, 900)).toBe(1);
  });
  it("keeps moving along level stretches", () => {
    const steps = [150, 175, 200, 225, 250].map((y) => drawnAt(heights, y));
    steps.slice(1).forEach((s, i) => expect(s).toBeGreaterThan(steps[i]));
    expect(drawnAt(heights, 200)).toBeCloseTo(0.5);
  });
});
