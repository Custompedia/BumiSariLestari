import { BODY, EMBLEM_VIEWBOX, LEAVES } from "./emblem";

/** The logo emblem in one colour, where a photo is still missing. */
export const Sprout = ({ className }: { className?: string }) => (
  <svg viewBox={EMBLEM_VIEWBOX} aria-hidden="true" className={className} fill="currentColor">
    <path d={BODY} fillRule="evenodd" />
    {LEAVES.map((leaf) => (
      <path key={leaf.id} d={leaf.d} fillRule="evenodd" />
    ))}
  </svg>
);
