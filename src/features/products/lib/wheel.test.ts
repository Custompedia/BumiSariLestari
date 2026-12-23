import { describe, expect, it } from "vitest";
import { settle, WHEEL_STEP, wheelPlace, wheelTop } from "./wheel";

describe("wheel", () => {
  it("puts the current product upright and full size on top", () => {
    expect(wheelPlace(3, 3, 7)).toEqual({ angle: 0, scale: 1, opacity: 1 });
  });
  it("leans the neighbours away from the top, smaller", () => {
    expect(wheelPlace(4, 3, 7).angle).toBe(WHEEL_STEP);
    expect(wheelPlace(2, 3, 7).angle).toBe(-WHEEL_STEP);
    expect(wheelPlace(4, 3, 7).scale).toBeLessThan(1);
  });
  it("continues with the last product to the left of the first", () => {
    expect(wheelPlace(6, 0, 7).angle).toBe(-WHEEL_STEP);
    expect(wheelPlace(0, 6, 7).angle).toBe(WHEEL_STEP);
  });
  it("hides a product where it changes sides", () => {
    expect(wheelPlace(0, 3.5, 7).opacity).toBe(0);
    expect(wheelPlace(0, 3.45, 7).opacity).toBe(0);
  });
  it("rests on every product and never turns back", () => {
    for (const p of [0, 1, 2, 6]) expect(settle(p)).toBeCloseTo(p);
    for (let p = 0; p < 2; p += 0.05) expect(settle(p + 0.05)).toBeGreaterThan(settle(p));
  });
  it("names the product on top, also before the first", () => {
    expect(wheelTop(2.4, 7)).toBe(2);
    expect(wheelTop(-1, 7)).toBe(6);
    expect(wheelTop(7, 7)).toBe(0);
  });
});
