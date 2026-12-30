/**
 * Map of Asia for the About page (#markets), ref. the map on Delta Cafés' About
 * page: land in plain angular outlines, the tropics filled with drawings.
 *
 *   npm run map   ->  src/features/markets/data/map-outline.json   coastlines, drawn by the page
 *                     public/img/world-tropics.webp                the drawings, one picture
 *
 * Coastlines come from Natural Earth 110m (world-atlas), same frame as
 * projection.ts. The drawings are a picture because hundreds of small strokes
 * are slow to paint again while scrolling.
 */
import { readFile, writeFile } from "node:fs/promises";
import { geoArea } from "d3-geo";
import sharp from "sharp";
import topojsonClient from "topojson-client";
import { MOTIFS, PATTERNS } from "./map-motifs.mjs";

const { feature } = topojsonClient;
const frame = JSON.parse(await readFile("src/features/markets/data/map-frame.json", "utf8"));
const topo = JSON.parse(await readFile("node_modules/world-atlas/land-110m.json", "utf8"));
const land = feature(topo, topo.objects.land);
const GROUND = "#173a2a"; // --color-forest
const INK = "#f4f1e8"; // --color-paper
const PICTURE_WIDTH = 3000;

const unit = frame.width / (frame.east - frame.west); // map units per degree
const px = ([lon, lat]) => [(lon - frame.west) * unit, (frame.north - lat) * unit];
const n = (v) => Number(v.toFixed(1));

/** Douglas–Peucker on an open line, in degrees. */
function simplify(line, tolerance) {
  if (line.length < 3) return line;
  const [a, b] = [line[0], line.at(-1)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
  let far = 0;
  let index = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const [x, y] = line[i];
    const distance = Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / length;
    if (distance > far) [far, index] = [distance, i];
  }
  if (far <= tolerance) return [a, b];
  return [...simplify(line.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(line.slice(index), tolerance)];
}

/** Closed ring: split at the point farthest from the start, so both halves have real ends. */
function simplifyRing(ring, tolerance) {
  const points = ring.slice(0, -1);
  const away = (q) => Math.hypot(q[0] - points[0][0], q[1] - points[0][1]);
  const split = points.reduce((best, q, i) => (away(q) > away(points[best]) ? i : best), 0);
  return [...simplify(points.slice(0, split + 1), tolerance).slice(0, -1), ...simplify([...points.slice(split), points[0]], tolerance).slice(0, -1)];
}

/** Straight coast with slightly rounded corners. */
function rounded(points, radius) {
  const at = (from, to) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    const k = Math.min(radius, length * 0.45) / length;
    return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
  };
  const xy = (q) => `${n(q[0])} ${n(q[1])}`;
  return (
    points
      .map((q, i) => {
        const before = at(q, points.at(i - 1));
        const after = at(q, points[(i + 1) % points.length]);
        return `${i ? "L" : "M"}${xy(before)}Q${xy(q)} ${xy(after)}`;
      })
      .join("") + "Z"
  );
}

const inBox = (ring, [w, s, e, north]) => ring.every(([lon, lat]) => lon >= w && lon <= e && lat >= s && lat <= north);
const NUSANTARA = [94, -12, 142, 20];
const AFRICA = [-20, -36, 60, 38];
const JAVA = [104, -9.6, 116, -5];

const coasts = [];
let java = "";
for (const polygon of land.features.flatMap((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates))) {
  const [coast, ...lakes] = polygon;
  // land that crosses the date line stays in one piece, east of the frame
  const crosses = coast.some(([lon]) => lon > 170) && coast.some(([lon]) => lon < -170);
  const ring = crosses ? coast.map(([lon, lat]) => [lon < -100 ? lon + 360 : lon, lat]) : coast;
  if (ring.every(([, lat]) => lat < -56)) continue; // Antarctica
  const size = geoArea({ type: "Polygon", coordinates: [ring] }) * 3283; // square degrees
  const near = inBox(ring, NUSANTARA);
  if (size < (near ? 0.5 : 2)) continue;
  if (inBox(ring, AFRICA) || !ring.some(([lon, lat]) => lon > frame.west - 4 && lon < frame.east + 4 && lat > frame.south - 4 && lat < frame.north + 4)) continue; // outside the map
  const arctic = ring[0][1] > 62;
  const detail = size > 400 ? 0.9 : near ? 0.35 : arctic ? 1.8 : 0.45;
  const d = rounded(simplifyRing(ring, detail).map(px), size > 400 ? 8 : 4);
  if (inBox(ring, JAVA)) java = d;
  else coasts.push(d + lakes.filter((lake) => geoArea({ type: "Polygon", coordinates: [[...lake].reverse()] }) * 3283 > 20).map((lake) => rounded(simplifyRing(lake, 1).map(px), 6)).join(""));
}
await writeFile("src/features/markets/data/map-outline.json", JSON.stringify({ coasts, java }) + "\n");

/* The drawings: areas (lon/lat corners) of a pattern, then the drawings [name, lon, lat, size in degrees, turn]. */
const AREAS = [
  // India and mainland Asia
  ["steps", [[66, 26], [92, 26], [92, 22], [66, 22]]],
  ["seeds", [[98, 38], [105, 38], [105, 25.5], [98, 25.5]]],
  ["terrace", [[117.5, 38], [124, 38], [124, 26], [117.5, 26]]],
  ["parang", [[106, 26], [124, 26], [124, 16], [106, 16]]],
  ["seeds", [[98, 12], [106.4, 12], [106.4, 0], [98, 0]]],
  // Korea and Japan
  ["kawung", [[124, 39.5], [130, 39.5], [130, 33], [124, 33]]],
  ["stripes", [[130, 46], [147, 46], [147, 30], [130, 30]]],
  // islands
  ["parang", [[94, 6.5], [106.5, 6.5], [106.5, -6.4], [94, -6.4]]],
  ["kawung", [[108, 8], [119.2, 8], [119.2, -5], [108, -5]]],
  ["stripes", [[119, 20], [128, 20], [128, -6], [119, -6]]],
  ["terrace", [[128, 2], [156, 2], [156, -10.4], [128, -10.4]]],
];
const DRAWINGS = [
  ["avocado", 78, 16.6, 9],
  ["leaf", 98.6, 19.5, 11, 24],
  ["watermelon", 111.3, 31.6, 10.5],
];
/** The drawings end in straight lines, as if they were cut out: west, north, east, south. */
const BELTS = [
  [66, 25.5, 98, 0],
  [98, 37, 124, 0],
  [124, 39, 130, 33],
];
/** Islands are filled as a whole, so no line here. */
const ISLANDS = [
  [94, 6.4, 98.6, -11],
  [98.6, 4.6, 106.5, -11],
  [106.5, 20, 128, -11],
  [128, 1, 156, -10.5],
  [130, 46, 147, 30],
];

const paint = (drawing) => drawing.replaceAll('fill="G"', `fill="${GROUND}"`).replaceAll("currentColor", INK);
const line = (points) => points.map((q, i) => `${i ? "L" : "M"}${px(q).map(n).join(" ")}`).join("") + "Z";
const defs = Object.entries(PATTERNS)
  .map(([name, [w, h, drawing, turn]]) => `<pattern id="${name}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${turn ? ` patternTransform="${turn}"` : ""}>${paint(drawing)}</pattern>`)
  .join("");
const boxes = (list) => list.map(([w, north, e, s]) => line([[w, north], [e, north], [e, s], [w, s]])).join("");
const areas = AREAS.map(([name, corners]) => `<path d="${line(corners)}" fill="url(#${name})"/>`).join("");
const drawings = DRAWINGS.map(([name, lon, lat, size, turn = 0]) => {
  const [x, y] = px([lon, lat]);
  const k = (size * unit) / 100;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${k.toFixed(3)})" stroke-width="${(1.5 / k).toFixed(2)}">${paint(MOTIFS[name]())}</g>`;
}).join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${frame.width} ${frame.height}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
<defs>${defs}<clipPath id="land"><path d="${coasts.join("")}" clip-rule="evenodd"/></clipPath><clipPath id="belts"><path d="${boxes([...BELTS, ...ISLANDS])}"/></clipPath></defs>
<g clip-path="url(#land)"><g clip-path="url(#belts)">${areas}${drawings}</g><path d="${boxes(BELTS)}"/></g></svg>`;
await sharp(Buffer.from(svg), { density: 72 * (PICTURE_WIDTH / frame.width), unlimited: true }).resize({ width: PICTURE_WIDTH }).webp({ quality: 82, alphaQuality: 90 }).toFile("public/img/world-tropics.webp");
console.log(`world map: ${coasts.length + 1} coastlines, ${DRAWINGS.length} drawings`);
