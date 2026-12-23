/**
 * Photos and cut-out produce drifting around the headline. `className` places
 * them (percentages of the intro), `drift` is how far they travel while the
 * intro scrolls by (share of the viewport height, higher = nearer to the
 * viewer) and `sway` how far they follow the mouse, in pixels.
 */
export type Float = {
  src: string;
  className: string;
  sizes: string;
  tilt?: number;
  drift: number;
  sway: number;
  /** Transparent cut-out instead of a rectangular photo: it also bobs slowly. */
  cutout?: boolean;
};

export const FLOATS: readonly Float[] = [
  {
    src: "/img/products/purple-sweet-potato.jpg",
    className: "left-[5%] top-[7%] w-[34vw] aspect-[4/5] md:left-[4%] md:top-[10%] md:w-[15vw]",
    sizes: "(min-width: 768px) 15vw, 34vw",
    drift: 0.18,
    sway: 14,
  },
  {
    src: "/img/cutouts/rock-melon-half.png",
    className: "right-[7%] top-[9%] w-[27vw] md:right-[17%] md:top-[7%] md:w-[10.5vw]",
    sizes: "(min-width: 768px) 11vw, 27vw",
    tilt: 14,
    drift: 0.42,
    sway: 30,
    cutout: true,
  },
  {
    src: "/img/home/crates.jpg",
    className: "bottom-[7%] left-[5%] w-[46vw] aspect-[4/3] md:bottom-[9%] md:left-[7%] md:w-[20vw]",
    sizes: "(min-width: 768px) 20vw, 46vw",
    drift: 0.26,
    sway: 18,
  },
  {
    src: "/img/products/salak.jpg",
    className: "max-md:hidden right-[4%] top-[38%] w-[14vw] aspect-[3/4]",
    sizes: "14vw",
    drift: 0.14,
    sway: 12,
  },
  {
    src: "/img/cutouts/avocado.png",
    className: "max-md:hidden left-[8%] top-[51%] w-[8.5vw]",
    sizes: "9vw",
    tilt: -18,
    drift: 0.5,
    sway: 34,
    cutout: true,
  },
  {
    src: "/img/cutouts/purple-sweet-potato.png",
    className: "bottom-[9%] right-[9%] w-[27vw] md:bottom-[8%] md:right-[19%] md:w-[9vw]",
    sizes: "(min-width: 768px) 9vw, 27vw",
    tilt: -8,
    drift: 0.38,
    sway: 26,
    cutout: true,
  },
];

const MELON = "/img/cutouts/rock-melon-half.png";
const PURPLE = "/img/cutouts/purple-sweet-potato.png";
const PURPLE_2 = "/img/cutouts/purple-sweet-potato-2.png";
const AVOCADO = "/img/cutouts/avocado.png";
const AVOCADO_2 = "/img/cutouts/avocado-2.png";
const SALAK = "/img/cutouts/salak.png";
const SALAK_2 = "/img/cutouts/salak-2.png";
const POTATO = "/img/cutouts/potato.png";

/** Produce laid in an oval around "Four things we stand by", clockwise from the right. */
export const RING = [
  MELON, SALAK, AVOCADO, POTATO, PURPLE, SALAK_2, MELON, AVOCADO_2, PURPLE_2, POTATO, AVOCADO, SALAK, MELON, PURPLE, AVOCADO_2, SALAK_2,
].map(
  (src, i, all) => {
    const angle = (i / all.length) * Math.PI * 2;
    // fixed decimals: the server and the browser must print the same style
    return { src, left: `${(50 + 41 * Math.cos(angle)).toFixed(2)}%`, top: `${(50 + 39 * Math.sin(angle)).toFixed(2)}%`, tilt: (i * 67) % 360 };
  },
);
