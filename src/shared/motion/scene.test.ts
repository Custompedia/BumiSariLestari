import { describe, expect, it } from "vitest";
import { wipeScene } from "./scene";

const scene = wipeScene(0.3);

describe("wipe scene", () => {
  it("only rests with a single panel", () => {
    expect(scene.screens(1)).toBe(0.3);
  });
  it("opens every panel between two wipes, inside the scene", () => {
    for (const n of [1, 2, 3, 6]) {
      for (let i = 0; i < n; i++) {
        if (i > 0) expect(scene.openAt(i)).toBeGreaterThan(scene.wipeStart(i) + scene.wipe);
        expect(scene.openAt(i)).toBeLessThan(i < n - 1 ? scene.wipeStart(i + 1) : scene.screens(n));
        expect(scene.activeAt(scene.openAt(i), n).index).toBe(i);
      }
    }
  });
  it("changes the active panel halfway through a wipe and runs its progress from 0 to 1", () => {
    const half = scene.wipeStart(1) + scene.wipe / 2;
    expect(scene.activeAt(0, 3)).toEqual({ index: 0, progress: 0 });
    expect(scene.activeAt(half - 0.001, 3).index).toBe(0);
    expect(scene.activeAt(half - 0.001, 3).progress).toBeCloseTo(1, 2);
    expect(scene.activeAt(half + 0.001, 3).index).toBe(1);
    expect(scene.activeAt(half + 0.001, 3).progress).toBeCloseTo(0, 2);
    expect(scene.activeAt(scene.screens(3), 3)).toEqual({ index: 2, progress: 1 });
  });
});
