import { describe, expect, it } from "vitest";
import { activeAt, settledAt } from "./chapters";

describe("chapters", () => {
  it("has no active card at the start and the last one at the end", () => {
    expect(activeAt(0, 4)).toBe(-1);
    expect(activeAt(1, 4)).toBe(3);
  });
  it("jumping to a chapter lands on its own card", () => {
    for (let i = 0; i < 4; i++) expect(activeAt(settledAt(i, 4), 4)).toBe(i);
  });
  it("settles every card before the scene ends", () => {
    expect(settledAt(3, 4)).toBeLessThan(1);
  });
});
