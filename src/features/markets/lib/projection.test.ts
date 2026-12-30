import { describe, expect, it } from "vitest";
import { MAP, arc, project } from "./projection";

describe("project", () => {
  it("maps the frame corners", () => {
    expect(project([MAP.west, MAP.north])).toMatchObject({ x: 0, y: 0, left: 0, top: 0 });
    const se = project([MAP.east, MAP.south]);
    expect(se.x).toBeCloseTo(MAP.width);
    expect(se.y).toBeCloseTo(MAP.height);
  });
  it("maps the centre to 50%", () => {
    const c = project([(MAP.west + MAP.east) / 2, (MAP.north + MAP.south) / 2]);
    expect(c.left).toBeCloseTo(50);
    expect(c.top).toBeCloseTo(50);
  });
});

describe("arc", () => {
  it("is a quadratic curve that bows north", () => {
    const d = arc([100, 0], [110, 0]);
    const [, x1, y1, cx, cy, x2, y2] = d.match(/^M([\d.]+) ([\d.]+)Q([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)$/)!.map(Number);
    expect(x1).toBeLessThan(x2);
    expect(y1).toBeCloseTo(y2);
    expect(cx).toBeCloseTo((x1 + x2) / 2, 0); // the path is written with one decimal
    expect(cy).toBeLessThan(y1);
  });
});
