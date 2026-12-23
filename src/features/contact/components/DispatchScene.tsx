"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { gsap, prefersReducedMotion } from "@/shared/motion/gsap";
import { useCart } from "@/features/cart";
import type { DeskState } from "@/features/inquiry";
import { box, onSurface, prism, project, ring, slab, trace, type Point, type Solid } from "../lib/iso";

/** Without a cut-out photo (yet) a product is a sack in the carton. */
export type Cutout = { slug: string; src?: string };

const DECK = slab(0, 0, 0, 400, 340, 26, 46);
const GRID = Array.from({ length: 15 }, (_, i) => -140 + i * 50);

/* The carton stands at the back of the deck. */
const [CX, CY, CW, CD, CH] = [104, 46, 156, 134, 92];
const [X2, Y2, BASE, RIM] = [CX + CW, CY + CD, 26, 26 + CH];
const CARTON = box(CX, CY, BASE, CW, CD, CH);
const FLAP = 46;
const BACK_WALLS = trace([[CX, Y2, RIM], [CX, CY, RIM], [X2, CY, RIM], [X2, CY, BASE], [CX, CY, BASE], [CX, Y2, BASE]], true);
const BACK_FLAPS = [
  trace([[CX, CY, RIM], [X2, CY, RIM], [X2 - 10, CY - FLAP, RIM + 20], [CX + 10, CY - FLAP, RIM + 20]], true),
  trace([[CX, CY, RIM], [CX, Y2, RIM], [CX - FLAP, Y2 - 10, RIM + 20], [CX - FLAP, CY + 10, RIM + 20]], true),
];
const FRONT_FLAPS = [
  trace([[CX, Y2, RIM], [X2, Y2, RIM], [X2 - 10, Y2 + FLAP * 0.7, RIM - 26], [CX + 10, Y2 + FLAP * 0.7, RIM - 26]], true),
  trace([[X2, CY, RIM], [X2, Y2, RIM], [X2 + FLAP * 0.7, Y2 - 10, RIM - 26], [X2 + FLAP * 0.7, CY + 10, RIM - 26]], true),
];
const [MX, MY] = project(CX + CW / 2, CY + CD / 2, RIM);
/** Places in the carton, from back to front: middle of the foot from the middle of the opening, and size. */
const SLOTS = [
  { x: 2, y: 34, size: 128 },
  { x: -58, y: 62, size: 122 },
  { x: 60, y: 62, size: 122 },
  { x: 0, y: 92, size: 126 },
] as const;
/** Which places are used for one, two, three or four products. */
const PLACES = [[], [3], [1, 2], [1, 2, 3], [0, 1, 2, 3]] as const;
/** With an empty cart the flagship products float above the open carton. */
const FLOATING = [
  { x: -76, y: -34, size: 104 },
  { x: 74, y: -46, size: 104 },
  { x: 2, y: 6, size: 116 },
] as const;

const SCALE = slab(38, 214, 26, 112, 104, 20, 22);
const PAD = slab(262, 150, 26, 112, 168, 7, 26);

/* What waits on the pad: a ship, a plane, or a container while the visitor is not sure. */
const HULL: Point[] = [[346, 166], [346, 268], [320, 306], [294, 268], [294, 166]];
const SHIP: Solid[] = [prism(HULL, 33, 24), box(302, 172, 57, 36, 16, 34), box(299, 194, 57, 20, 30, 18), box(321, 194, 57, 20, 30, 18), box(299, 228, 57, 20, 30, 18), box(321, 228, 57, 20, 30, 18), box(299, 194, 75, 20, 30, 18), box(321, 194, 75, 20, 30, 18)];
const CONTAINER = box(290, 172, 33, 56, 124, 58);
const RIBS = Array.from({ length: 9 }, (_, i) => trace([[346, 184 + i * 12.5, 39], [346, 184 + i * 12.5, 85]]));
const WING = [[0, 76], [9, 62], [10, 22], [60, -12], [60, -26], [10, -10], [8, -44], [24, -60], [24, -70], [0, -64]] as const;
const PLANE = prism([...WING.map(([x, y]): Point => [318 + x, 230 + y]).reverse(), ...WING.slice(1, -1).map(([x, y]): Point => [318 - x, 230 + y])], 74, 9);

const LETTER = { x: 44, y: -250, w: 138, d: 88 };
const ENVELOPE = slab(LETTER.x, LETTER.y, 0, LETTER.w, LETTER.d, 7, 5);
const SWITCH = { x: 214, y: 478, w: 112, d: 50 };
const PILL = slab(SWITCH.x, SWITCH.y, 0, SWITCH.w, SWITCH.d, 9, 25);

const ROUTES = [
  trace([[CX + 40, Y2 + 4, 26], [CX + 40, 266, 26], [152, 266, 26]]),
  trace([[X2 + 4, 116, 26], [318, 116, 26], [318, 148, 26]]),
];

/* A tied sack, standing on (0, 0). */
const SACK = "M-34 0C-50 -14 -46 -58 -12 -76L-22 -94Q-10 -90 0 -96Q10 -90 22 -94L12 -76C46 -58 50 -14 34 0Q0 10 -34 0Z";
const SACK_FOLDS = "M-12 -76Q0 -70 12 -76M-12 -80Q0 -74 12 -80M-6 -70Q-20 -52 -24 -32M6 -70Q18 -54 22 -38";

function Shape({ solid }: { solid: Solid }) {
  return (
    <>
      {solid.sides.map((s) => (
        <path key={s.d} d={s.d} className={`iso-${s.tone}`} />
      ))}
      <path d={solid.top} className="iso-top" />
    </>
  );
}

function Slab({ solid }: { solid: ReturnType<typeof slab> }) {
  return (
    <>
      <path d={solid.side} className="iso-right" />
      <path d={solid.top} className="iso-top" />
    </>
  );
}

/** One object. Each group has one mover: the pointer, the open step (CSS), and the entrance. */
function Part({ name, depth, on, children }: { name: string; depth: number; on?: boolean; children: ReactNode }) {
  return (
    <g className="iso-part" data-part={name} data-depth={depth}>
      <g className="iso-lift" data-on={on || undefined}>
        <g className="iso-enter">{children}</g>
      </g>
    </g>
  );
}

const short = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

type Props = { desk: DeskState; cutouts: readonly Cutout[]; flagship: readonly Cutout[]; s: Pick<Dictionary["contactPage"], "from"> };

/**
 * The dispatch deck beside the quote form (idea: ThreeUI, Isometric Motion
 * Grid), drawn in lines like the footer. It follows the form: chosen products
 * drop into the carton, the scale counts them, the way of shipping waits on
 * the pad, the destination is on the edge of the deck, the envelope carries the sender's name, and
 * the switch turns on when the request is complete. Decoration only: all of it
 * is in the form as well. Colours and movement: globals.css, ".iso-".
 */
export function DispatchScene({ desk, cutouts, flagship, s }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const lines = useCart();
  const chosen = lines.slice(-4).map((l): Cutout => cutouts.find((c) => c.slug === l.slug) ?? { slug: l.slug });
  const places = PLACES[chosen.length];
  const ready = desk.filled && lines.length > 0;

  useEffect(() => {
    const el = svg.current!;
    if (prefersReducedMotion() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const parts = [...el.querySelectorAll<SVGGElement>(".iso-part")].map((g) => ({
      depth: Number(g.dataset.depth),
      x: gsap.quickTo(g, "x", { duration: 0.9, ease: "power3.out" }),
      y: gsap.quickTo(g, "y", { duration: 0.9, ease: "power3.out" }),
    }));
    const move = (e: PointerEvent) => {
      const [px, py] = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5];
      for (const p of parts) {
        p.x(px * p.depth);
        p.y(py * p.depth * 0.7);
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const product = (c: Cutout, place: { x: number; y: number; size: number }, className: string, i = 0) => c.src ? (
    <image
      key={c.slug}
      href={c.src}
      x={MX + place.x - place.size / 2}
      y={MY + place.y - place.size}
      width={place.size}
      height={place.size}
      preserveAspectRatio="xMidYMax meet"
      className={className}
      style={{ "--i": i } as CSSProperties}
    />
  ) : (
    <g key={c.slug} transform={`translate(${MX + place.x} ${MY + place.y})`}>
      <g className={className}>
        <path d={SACK} className="iso-top" />
        <path d={SACK_FOLDS} />
      </g>
    </g>
  );

  return (
    <svg ref={svg} viewBox="0 0 740 640" aria-hidden="true" className="iso size-full overflow-visible" data-sent={desk.sent || undefined}>
      <g className="iso-grid">
        {GRID.map((n) => (
          <path key={n} d={`${trace([[n, -140, -26], [n, 560, -26]])}${trace([[-140, n, -26], [560, n, -26]])}`} />
        ))}
      </g>

      <Part name="deck" depth={6}>
        <Slab solid={DECK} />
        {ROUTES.map((d) => (
          <path key={d} d={d} className="iso-route" />
        ))}
        <text key={desk.country ? "to" : "none"} transform={onSurface("left", 128, 340, 7)} className="iso-print iso-count" fontSize="17">
          {desk.country && `→ ${short(desk.country, 18)}`}
        </text>
      </Part>

      <Part name="carton" depth={12} on={desk.step === 0}>
        {BACK_FLAPS.map((d) => (
          <path key={d} d={d} className="iso-left" />
        ))}
        <path d={BACK_WALLS} className="iso-inside" />
        {chosen.map((c, i) => ({ c, slot: places[i] })).sort((a, b) => a.slot - b.slot).map(({ c, slot }) => product(c, SLOTS[slot], "iso-drop"))}
        <Shape solid={{ ...CARTON, top: "" }} />
        {FRONT_FLAPS.map((d) => (
          <path key={d} d={d} className="iso-top" />
        ))}
        <text transform={onSurface("left", CX + 24, Y2, BASE + 26)} className="iso-print" fontSize="30">
          BSL
        </text>
        {/* "this side up" */}
        {[26, 46].map((y) => (
          <path key={y} d={trace([[X2, Y2 - y, BASE + 20], [X2, Y2 - y, BASE + 44]]) + trace([[X2, Y2 - y + 6, BASE + 37], [X2, Y2 - y, BASE + 44], [X2, Y2 - y - 6, BASE + 37]])} />
        ))}
        <g className="iso-float" data-off={lines.length > 0 || undefined}>
          {flagship.map((c, i) => product(c, FLOATING[i], "iso-bob", i))}
        </g>
      </Part>

      <Part name="scale" depth={16} on={desk.step === 0 && lines.length > 0}>
        <Slab solid={SCALE} />
        {[42, 33, 20].map((r) => (
          <path key={r} d={ring(94, 260, r, 46)} className={r === 33 ? "iso-dial" : undefined} />
        ))}
        <text key={lines.length} transform={onSurface("top", 94, 260, 46)} textAnchor="middle" dy="8" className="iso-count" fontSize="25">
          {lines.length}
        </text>
      </Part>

      <Part name="pad" depth={16} on={desk.step === 1}>
        <Slab solid={PAD} />
        <g className="iso-way" data-on={desk.shipping === "unsure" || undefined}>
          <Shape solid={CONTAINER} />
          {RIBS.map((d) => (
            <path key={d} d={d} className="iso-faint" />
          ))}
        </g>
        <g className="iso-way" data-on={desk.shipping === "sea" || undefined}>
          {SHIP.map((solid) => (
            <Shape key={solid.top} solid={solid} />
          ))}
        </g>
        <g className="iso-way" data-on={desk.shipping === "air" || undefined}>
          <Shape solid={PLANE} />
        </g>
      </Part>

      <Part name="letter" depth={34} on={desk.step === 2}>
        <g className="iso-send">
          <g className="iso-bob">
            <Slab solid={ENVELOPE} />
            <path d={trace([[LETTER.x + 2, LETTER.y + 2, 7], [LETTER.x + LETTER.w / 2, LETTER.y + LETTER.d * 0.52, 7], [LETTER.x + LETTER.w - 2, LETTER.y + 2, 7]])} />
            <text transform={onSurface("top", LETTER.x + 12, LETTER.y + LETTER.d - 13, 7)} className="iso-print" fontSize="12">
              {desk.name && `${s.from} ${short(desk.name, 13)}`}
            </text>
          </g>
        </g>
      </Part>

      <Part name="switch" depth={26} on={ready}>
        <g className="iso-bob" style={{ "--i": 2 } as CSSProperties}>
          <Slab solid={PILL} />
          <path d={ring(SWITCH.x + 25, SWITCH.y + 25, 14, 9)} />
          <path d={trace([[SWITCH.x + 70, SWITCH.y + 26, 9], [SWITCH.x + 80, SWITCH.y + 35, 9], [SWITCH.x + 98, SWITCH.y + 14, 9]])} className="iso-check" data-on={ready || desk.sent || undefined} />
        </g>
      </Part>
    </svg>
  );
}
