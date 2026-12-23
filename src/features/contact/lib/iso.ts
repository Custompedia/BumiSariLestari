/**
 * Isometric drawing: a floor with x running down to the right and y down to the
 * left, z straight up. Every function returns SVG path data or a transform.
 */
export type Point = readonly [x: number, y: number];

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
/** Where the floor's corner (0, 0, 0) lies in the picture. */
const ORIGIN: Point = [350, 176];

const round = (n: number) => Math.round(n * 10) / 10;

export const project = (x: number, y: number, z = 0): Point => [round(ORIGIN[0] + (x - y) * COS), round(ORIGIN[1] + (x + y) * SIN - z)];

const path = (points: readonly Point[], close = true) => `M${points.map((p) => p.join(" ")).join("L")}${close ? "Z" : ""}`;

/** A line or, closed, a surface through points in space. */
export const trace = (points: readonly (readonly [number, number, number])[], close = false) => path(points.map(([x, y, z]) => project(x, y, z)), close);

/** Floor plan of a rectangle with round corners. */
export function roundRect(x: number, y: number, w: number, d: number, r: number, steps = 7): Point[] {
  const corners = [
    [x + w - r, y + d - r, 0],
    [x + r, y + d - r, 1],
    [x + r, y + r, 2],
    [x + w - r, y + r, 3],
  ];
  return corners.flatMap(([cx, cy, quarter]) =>
    Array.from({ length: steps + 1 }, (_, i): Point => {
      const a = ((quarter + i / steps) * Math.PI) / 2;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    }),
  );
}

/** A circle lying flat. */
export const ring = (cx: number, cy: number, r: number, z: number) => path(Array.from({ length: 40 }, (_, i) => project(cx + r * Math.cos((i * Math.PI) / 20), cy + r * Math.sin((i * Math.PI) / 20), z)));

export type Solid = { top: string; sides: { d: string; tone: "left" | "right" }[] };

/**
 * A flat shape given height: its top, and the walls that face the viewer from
 * back to front. The plan goes round clockwise in the picture (from +x to +y).
 */
export function prism(plan: readonly Point[], z: number, height: number): Solid {
  const walls = plan.flatMap(([x1, y1], i) => {
    const [x2, y2] = plan[(i + 1) % plan.length];
    const [nx, ny] = [y2 - y1, x1 - x2]; // points out of the shape
    if (nx + ny <= 0.001) return [];
    return [{ depth: x1 + y1 + x2 + y2, tone: nx > ny ? ("right" as const) : ("left" as const), d: path([project(x1, y1, z), project(x2, y2, z), project(x2, y2, z + height), project(x1, y1, z + height)]) }];
  });
  return { top: path(plan.map(([x, y]) => project(x, y, z + height))), sides: walls.sort((a, b) => a.depth - b.depth).map(({ d, tone }) => ({ d, tone })) };
}

export const box = (x: number, y: number, z: number, w: number, d: number, h: number) =>
  prism(
    [
      [x + w, y],
      [x + w, y + d],
      [x, y + d],
      [x, y],
    ],
    z,
    h,
  );

/** A slab with round corners has one smooth wall instead of many small ones. */
export function slab(x: number, y: number, z: number, w: number, d: number, h: number, r: number) {
  const plan = roundRect(x, y, w, d, r);
  const top = plan.map(([px, py]) => project(px, py, z + h));
  const left = top.reduce((best, p, i) => (p[0] < top[best][0] ? i : best), 0);
  const right = top.reduce((best, p, i) => (p[0] > top[best][0] ? i : best), 0);
  const front: Point[] = [];
  for (let i = right; ; i = (i + 1) % top.length) {
    front.push(top[i]);
    if (i === left) break;
  }
  return { top: path(top), side: path([...front, ...[...front].reverse().map(([px, py]): Point => [px, round(py + h)])]) };
}

/** Lays text or a flat drawing on a surface: the top, or the wall on the left or right. */
export function onSurface(surface: "top" | "left" | "right", x: number, y: number, z: number) {
  const [e, f] = project(x, y, z);
  const axes = { top: [COS, SIN, -COS, SIN], left: [COS, SIN, 0, 1], right: [COS, -SIN, 0, 1] }[surface];
  return `matrix(${axes.map((n) => n.toFixed(4)).join(" ")} ${e} ${f})`;
}
