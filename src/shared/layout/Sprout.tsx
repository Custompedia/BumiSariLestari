import { EMBLEM_VIEWBOX, GLOBE, LAND, LEAVES, STEM } from "./emblem";

/** The logo emblem in one colour, where a photo is still missing. */
export const Sprout = ({ className }: { className?: string }) => (
  <svg viewBox={EMBLEM_VIEWBOX} aria-hidden="true" className={className} fill="currentColor">
    <g stroke="currentColor">
      <ellipse {...GLOBE} fill="none" strokeWidth={9} />
      <path d={LAND} fillRule="evenodd" strokeWidth={6} />
    </g>
    <path d={STEM} />
    {LEAVES.map((leaf) => (
      <path key={leaf.id} d={leaf.d} />
    ))}
  </svg>
);
