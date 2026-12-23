/** One month as an arc on a circle around (0, 0), January first, clockwise. `gap` is in degrees on each side. */
export function monthArc(month: number, radius: number, gap: number) {
  const point = (deg: number): [number, number] => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return [radius * Math.cos(rad), radius * Math.sin(rad)];
  };
  const start = point((month - 1) * 30 + gap);
  const end = point(month * 30 - gap);
  const f = (n: number) => n.toFixed(2);
  return { start, middle: point(month * 30 - 15), end, d: `M${f(start[0])} ${f(start[1])}A${radius} ${radius} 0 0 1 ${f(end[0])} ${f(end[1])}` };
}
