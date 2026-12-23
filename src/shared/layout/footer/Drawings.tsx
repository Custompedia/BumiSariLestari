/**
 * Line drawings that stand on the dividers of the footer panel (ref. the
 * wireframes in the Floema footer): the client's export cartons, a kabocha and
 * sweet potatoes. Each one rests on the bottom edge of its viewBox. Every
 * stroke has pathLength 1, so Footer.motion.tsx can draw it.
 */
type Props = { className?: string };

const svg = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
/** Shapes in front cover the ones behind them. */
const solid = { fill: "var(--color-forest-deep)" };

function Strokes({ d }: { d: readonly string[] }) {
  return d.map((path) => <path key={path} d={path} pathLength={1} />);
}

/** Two export cartons, the upper one open. */
export function Cartons({ className }: Props) {
  return (
    <svg viewBox="0 0 330 262" className={className} {...svg}>
      {/* lower carton: front, side, top edge */}
      <path d="M8 154H238V261H8Z" pathLength={1} {...solid} />
      <path d="M238 154L306 134V236L238 261" pathLength={1} {...solid} />
      <path d="M8 154L76 134H306" pathLength={1} />
      <Strokes
        d={[
          "M8 163H238L306 143", // lid
          "M40 197a7 7 0 0 1 14 0v10a7 7 0 0 1-14 0Z",
          "M192 197a7 7 0 0 1 14 0v10a7 7 0 0 1-14 0Z",
          "M268 180a5 6 0 0 1 9-3v13a5 6 0 0 1-9 3Z",
          "M78 238H168",
          "M96 246H150",
        ]}
      />
      {/* upper carton, open */}
      <path d="M92 40L112 6H288L268 28" pathLength={1} {...solid} />
      <path d="M36 52L92 34L62 62L4 80Z" pathLength={1} {...solid} />
      <path d="M36 52L92 34H282L226 52Z" pathLength={1} {...solid} />
      {/* what is inside */}
      <path d="M74 52C78 36 98 28 118 34C132 38 140 46 142 52" pathLength={1} {...solid} />
      <path d="M128 52C130 34 154 24 178 32C194 38 202 46 204 52" pathLength={1} {...solid} />
      <path d="M36 52H226V151H36Z" pathLength={1} {...solid} />
      <path d="M226 52L282 34V132L226 151" pathLength={1} {...solid} />
      <path d="M282 34L322 58L268 78L226 52" pathLength={1} {...solid} />
      <Strokes
        d={[
          "M62 92a7 7 0 0 1 14 0v10a7 7 0 0 1-14 0Z",
          "M186 92a7 7 0 0 1 14 0v10a7 7 0 0 1-14 0Z",
          "M250 98a5 6 0 0 1 9-3v13a5 6 0 0 1-9 3Z",
        ]}
      />
      <g stroke="none" fill="currentColor" className="font-display" textAnchor="middle">
        <text x="131" y="110" fontSize="34" letterSpacing="1">
          BSL
        </text>
        <text x="123" y="222" fontSize="34" letterSpacing="1">
          BSL
        </text>
      </g>
    </svg>
  );
}

/** How far each pair of ribs bulges from the middle. */
const RIBS = [178, 148, 98, 40];

/** A kabocha pumpkin: ribs between stem and base, with its short streaks. */
export function Kabocha({ className }: Props) {
  const rib = (dx: number) => `M${150 + dx * 0.1} 60C${150 + dx} 28 ${150 + dx * 0.98} 189 ${150 + dx * 0.36} 189`;
  return (
    <svg viewBox="0 0 300 190" className={className} {...svg}>
      <Strokes d={[...RIBS.flatMap((dx) => [rib(dx), rib(-dx)]), "M86 189H214"]} />
      <path d="M138 64C136 50 134 38 124 24C130 16 144 14 152 18C154 34 158 48 166 62C158 68 146 69 138 64Z" pathLength={1} {...solid} />
      <Strokes
        d={[
          "M124 24C132 28 146 26 152 18",
          "M146 62C145 50 142 38 138 27",
          "M30 92C26 104 25 116 27 128",
          "M46 82C42 92 40 102 40 112",
          "M66 126C67 138 70 148 75 157",
          "M84 84C80 94 78 104 78 114",
          "M124 100C122 112 122 124 124 136",
          "M172 92C175 104 176 116 175 128",
          "M176 144C174 154 171 162 167 169",
          "M218 86C222 96 224 108 224 120",
          "M224 138C221 148 217 156 211 163",
          "M262 88C268 100 270 114 268 128",
        ]}
      />
    </svg>
  );
}

/** Three sweet potatoes, one cut in half. */
export function SweetPotatoes({ className }: Props) {
  return (
    <svg viewBox="0 0 380 170" className={className} {...svg}>
      {/* behind, resting on the other two */}
      <path d="M70 92C92 54 148 22 206 24C250 26 286 44 304 62C312 70 306 78 294 82C240 100 150 112 96 110C78 109 62 104 70 92Z" pathLength={1} {...solid} />
      <Strokes d={["M304 62C314 58 322 58 332 52", "M128 66C138 60 148 56 158 54", "M196 44C206 43 214 44 222 46", "M238 72C246 71 252 68 258 65"]} />
      {/* left */}
      <path d="M14 132C34 100 82 84 132 90C178 95 210 116 220 138C226 154 204 169 160 169H74C40 169 2 158 14 132Z" pathLength={1} {...solid} />
      <Strokes d={["M14 132C8 130 6 124 1 122", "M54 118C64 112 74 108 84 107", "M116 112C126 112 134 114 142 117", "M88 148C100 151 112 151 124 149", "M168 132C174 135 179 139 183 144"]} />
      {/* right, cut: the skin, the face and its rings */}
      <path d="M244 88C284 82 338 104 364 134C374 148 366 169 340 169H262" pathLength={1} {...solid} />
      <ellipse cx="248" cy="128" rx="34" ry="41" pathLength={1} {...solid} />
      <ellipse cx="248" cy="128" rx="27" ry="33" pathLength={1} />
      <Strokes d={["M364 134C370 132 374 134 379 130", "M248 112C254 116 258 122 258 130", "M238 122C236 130 239 139 245 143", "M300 112C310 116 318 121 325 127", "M312 148C322 150 330 150 338 148"]} />
    </svg>
  );
}
