import frame from "../data/map-frame.json";

/** Equirectangular frame shared with scripts/build-world-map.mjs (same JSON). */
export const MAP = frame;

type LonLat = readonly [number, number];

/** Map coordinates for [longitude, latitude]: SVG units (x, y) and percentages (left, top) for HTML pins. */
export function project([lon, lat]: LonLat) {
  const x = ((lon - MAP.west) / (MAP.east - MAP.west)) * MAP.width;
  const y = ((MAP.north - lat) / (MAP.north - MAP.south)) * MAP.height;
  return { x, y, left: (x / MAP.width) * 100, top: (y / MAP.height) * 100 };
}

/** Shipping route as a quadratic curve that bows north between two places. */
export function arc(from: LonLat, to: LonLat) {
  const a = project(from);
  const b = project(to);
  const lift = Math.hypot(b.x - a.x, b.y - a.y) * 0.35;
  const f = (n: number) => n.toFixed(1);
  return `M${f(a.x)} ${f(a.y)}Q${f((a.x + b.x) / 2)} ${f(Math.min(a.y, b.y) - lift)} ${f(b.x)} ${f(b.y)}`;
}
