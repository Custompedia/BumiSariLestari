/**
 * Line drawings for the tropical belt of the world map (build-world-map.mjs):
 * the fruit, vegetables and tubers BSL exports, a volcano, terraces and batik
 * patterns. Every motif is drawn around 0,0 and fits a circle of radius 50.
 * `fill="G"` is the ground colour, so shapes in front cover the ones behind.
 */
const p = (d, extra = "") => `<path d="${d}" ${extra}/>`;
const c = (x, y, r, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;
const e = (x, y, rx, ry, deg = 0, extra = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${deg} ${x} ${y})" ${extra}/>`;
const G = 'fill="G"';
const INK = 'fill="currentColor" stroke="none"';
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const polar = (r, deg) => [(r * Math.cos((deg * Math.PI) / 180)).toFixed(1), (r * Math.sin((deg * Math.PI) / 180)).toFixed(1)];
const seeds = (n, r, size, from = 0, x = 0, y = 0) =>
  range(n, (i) => {
    const deg = from + (360 / n) * i;
    const [sx, sy] = polar(r, deg);
    return e(x + Number(sx), y + Number(sy), size, size * 0.5, deg, INK);
  });

let clipId = 0;
/** `inside` cut off at the edge of the shape `d`. */
const within = (d, inside) => {
  const id = `m${clipId++}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`;
};

const SALAK = "M2 -50C8 -34 42 -22 42 12C42 36 22 48 0 48C-22 48 -42 36 -42 12C-42 -20 -8 -32 2 -50Z";
const PAPAYA = "M0 -50C16 -50 20 -34 26 -16C34 6 32 48 0 48C-32 48 -34 6 -26 -16C-20 -34 -16 -50 0 -50Z";
const AVOCADO = "M0 -48C14 -48 18 -30 26 -16C46 10 34 46 0 46C-34 46 -46 10 -26 -16C-18 -30 -14 -48 0 -48Z";
const LEAF = "M0 50C-34 26 -34 -18 0 -50C34 -18 34 26 0 50Z";
const TUBER = "M-50 6C-34 -20 4 -26 30 -12C40 -6 46 0 52 2C44 12 34 24 8 26C-18 28 -40 22 -50 6Z";

export const MOTIFS = {
  melon: () =>
    c(0, 4, 42, G) +
    within("M0 -38A42 42 0 1 1 -0.1 -38Z", [14, 29].map((rx) => e(0, 4, rx, 42)).join("") + p("M0 -40V48") + [-22, -8, 6, 20, 33].map((y) => p(`M-44 ${y - 4}Q-22 ${y + 8} 0 ${y}T44 ${y - 4}`)).join("")) +
    p("M0 -38V-50M-10 -50H10"),
  melonHalf: () => c(0, 0, 46, G) + c(0, 0, 40) + c(0, 0, 18) + seeds(12, 24, 4) + range(6, (i) => p(`M0 0L${polar(15, i * 60).join(" ")}`)),
  watermelon: () =>
    p("M-50 -18H50A50 50 0 0 1 -50 -18Z", G) + p("M-42 -18A42 42 0 0 0 42 -18") + p("M-36 -18A36 36 0 0 0 36 -18") +
    [[-22, -8], [0, -8], [22, -8], [-12, 4], [12, 4], [0, 12]].map(([x, y]) => e(x, y, 2.2, 4, 0, INK)).join(""),
  salak: () =>
    p(SALAK, G) +
    within(SALAK, range(8, (row) => range(9, (i) => {
      const x = -56 + i * 14 + (row % 2) * 7;
      const y = -36 + row * 12;
      return p(`M${x} ${y}Q${x} ${y + 9} ${x + 7} ${y + 13}Q${x + 14} ${y + 9} ${x + 14} ${y}`);
    }))) + p("M2 -50L-3 -56"),
  papaya: () => p(PAPAYA, G) + p(PAPAYA, 'transform="translate(0 1) scale(.84)"') + e(0, 14, 11, 24) + range(4, (i) => c(-4, -1 + i * 9.5, 2.6, INK) + c(4, 3 + i * 9.5, 2.6, INK)),
  avocado: () => p(AVOCADO, G) + p(AVOCADO, 'transform="translate(0 1) scale(.82)"') + c(0, 16, 14) + p("M-7 12A9 9 0 0 1 1 6"),
  sweetPotato: () =>
    `<g transform="translate(2 -18) scale(.86)">${p(TUBER, G)}${p("M-22 -4Q-12 -8 -4 -8M8 6Q18 4 26 6M-14 12H0M52 2L60 -3")}</g>` +
    `<g transform="translate(-4 20) scale(-.9 .9)">${p(TUBER, G)}${p("M-22 -2Q-12 -6 -4 -6M8 8Q18 6 26 8M-14 14H0M52 2L60 6")}</g>`,
  kabocha: () =>
    p("M0 -22C-20 -38 -50 -26 -50 6C-50 32 -28 42 0 38C28 42 50 32 50 6C50 -26 20 -38 0 -22Z", G) +
    p("M0 -22C-34 -24 -36 34 -10 38M0 -22C34 -24 36 34 10 38M0 -22C-14 -16 -14 34 -3 38M0 -22C14 -16 14 34 3 38") +
    p("M-5 -23C-5 -34 -8 -40 -14 -44L-4 -48C2 -42 5 -34 6 -23Z", G),
  leaf: () => p(LEAF, G) + p("M0 56V-44") + range(6, (i) => p(`M0 ${34 - i * 13}L${22 - Math.abs(i - 2) * 3} ${20 - i * 13}M0 ${34 - i * 13}L${-22 + Math.abs(i - 2) * 3} ${20 - i * 13}`)),
  sprig: () => p("M0 50C2 20 -4 -10 0 -48") + [[-1, 26], [1, 14], [-1, 0], [1, -12], [-1, -24]].map(([s, y]) => p(`M0 ${y}C${s * 8} ${y - 18} ${s * 30} ${y - 18} ${s * 36} ${y - 22}C${s * 34} ${y - 4} ${s * 16} ${y + 4} 0 ${y}ZM0 ${y}L${s * 24} ${y - 13}`, G)).join(""),
  sun: () => c(0, 0, 18, G) + c(0, 0, 10) + range(16, (i) => p(`M${polar(24, i * 22.5).join(" ")}L${polar(i % 2 ? 36 : 48, i * 22.5).join(" ")}`)),
  volcano: () =>
    p("M-50 40L-12 -30Q0 -24 12 -30L50 40Z", G) + p("M-12 -30Q-6 -20 -10 -6M0 -26Q2 -8 -2 8M12 -30Q8 -14 14 0") +
    p("M-38 18Q-19 10 0 18T38 18M-44 29Q-22 21 0 29T44 29") + p("M-4 -36C-12 -42 -2 -48 -8 -54M6 -36C0 -42 10 -46 6 -52"),
  pineapple: () =>
    p("M0 -14C-8 -30 -22 -34 -30 -32C-22 -26 -18 -20 -14 -12M0 -14C8 -30 22 -34 30 -32C22 -26 18 -20 14 -12M-10 -16C-14 -34 -12 -44 -16 -50C-4 -44 0 -32 0 -22C0 -32 4 -44 16 -50C12 -44 14 -34 10 -16", G) +
    e(0, 17, 25, 32, 0, G) +
    within("M0 -15A25 32 0 1 1 -0.1 -15Z", range(9, (i) => p(`M${-70 + i * 13} -20L${-10 + i * 13} 52M${70 - i * 13} -20L${10 - i * 13} 52`))),
};

/** Repeating patterns: [tile width, tile height, drawing]. Kawung and parang are classic batik of Central Java. */
export const PATTERNS = {
  kawung: [26, 26, [45, 135, 225, 315].map((deg) => `<g transform="translate(13 13) rotate(${deg})">${e(9, 0, 7.4, 4)}${p("M6 0H12")}</g>`).join("") + c(13, 13, 1.1, INK) + c(0, 0, 1.1, INK) + c(26, 0, 1.1, INK) + c(0, 26, 1.1, INK) + c(26, 26, 1.1, INK)],
  parang: [22, 22, `<g>${p("M0 0V22M22 0V22")}${p("M3 4C14 2 18 8 11 12C6 15 8 20 19 18")}</g>`, "rotate(38)"],
  stripes: [9, 9, p("M0 0V9"), "rotate(45)"],
  terrace: [48, 11, p("M0 6Q12 0 24 6T48 6")],
  seeds: [18, 18, e(4.5, 4.5, 3.4, 1.7, 45) + e(13.5, 13.5, 3.4, 1.7, -45)],
  steps: [24, 12, p("M0 12V6H12V0H24M12 12V6")],
};
