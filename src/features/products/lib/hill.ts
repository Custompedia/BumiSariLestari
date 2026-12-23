/**
 * The hill under the flagship products, seen from above like a terraced field:
 * rings that swell and narrow a little. Drawn once on the server; radius 1000.
 */
const TERRACES = [
  { radius: 984, wobble: 5, fill: "var(--color-leaf)" },
  { radius: 962, wobble: 8, fill: "#2f7a54" },
  { radius: 872, wobble: 10, fill: "#235c40" },
  { radius: 836, wobble: 12, fill: "#1d4b35" },
  { radius: 790, wobble: 14, fill: "var(--color-forest)" },
] as const;

/** The text runs on the second terrace. */
export const RING_RADIUS = 902;

function ring(radius: number, wobble: number, turn: number) {
  const POINTS = 120;
  const at = (i: number) => {
    const a = (i / POINTS) * Math.PI * 2;
    const r = radius + wobble * (0.6 * Math.sin(a * 9 + turn) + 0.4 * Math.sin(a * 14 - turn * 2));
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  };
  return `M${Array.from({ length: POINTS }, (_, i) => at(i)).join("L")}Z`;
}

export const HILL = TERRACES.map(({ radius, wobble, fill }, i) => ({ d: ring(radius, wobble, i * 1.7), fill }));
