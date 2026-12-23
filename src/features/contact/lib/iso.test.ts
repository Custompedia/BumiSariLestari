import { describe, expect, it } from "vitest";
import { box, onSurface, project, roundRect, slab } from "./iso";

describe("isometric drawing", () => {
  it("sends x down to the right, y down to the left and z up", () => {
    const [ox, oy] = project(0, 0);
    expect(project(100, 0)).toEqual([ox + 86.6, oy + 50]);
    expect(project(0, 100)).toEqual([ox - 86.6, oy + 50]);
    expect(project(0, 0, 40)).toEqual([ox, oy - 40]);
  });
  it("shows two walls of a box, one on each side", () => {
    expect(box(0, 0, 0, 10, 10, 10).sides.map((s) => s.tone).sort()).toEqual(["left", "right"]);
  });
  it("rounds corners without leaving the rectangle", () => {
    const plan = roundRect(10, 20, 100, 60, 15);
    expect(Math.min(...plan.map((p) => p[0]))).toBeCloseTo(10);
    expect(Math.max(...plan.map((p) => p[1]))).toBeCloseTo(80);
  });
  it("closes the paths of a slab and places text on a surface", () => {
    const { top, side } = slab(0, 0, 0, 100, 80, 12, 20);
    expect(top.endsWith("Z") && side.endsWith("Z")).toBe(true);
    expect(onSurface("left", 0, 0, 0)).toBe(`matrix(0.8660 0.5000 0 1 ${project(0, 0).join(" ")})`.replace(" 0 1 ", " 0.0000 1.0000 "));
  });
});
