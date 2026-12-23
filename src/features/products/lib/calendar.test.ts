import { describe, expect, it } from "vitest";
import { monthArc } from "./calendar";

describe("monthArc", () => {
  it("starts January at twelve o'clock", () => {
    const [x, y] = monthArc(1, 100, 0).start;
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(-100);
  });
  it("covers the full circle without a gap", () => {
    for (let m = 1; m <= 12; m++) {
      const end = monthArc(m, 100, 0).end;
      const next = monthArc(m === 12 ? 1 : m + 1, 100, 0).start;
      expect(end[0]).toBeCloseTo(next[0]);
      expect(end[1]).toBeCloseTo(next[1]);
    }
  });
  it("puts the middle of April at half past the right side", () => {
    const [x, y] = monthArc(4, 100, 3).middle;
    expect(x).toBeGreaterThan(90);
    expect(y).toBeGreaterThan(0);
  });
});
