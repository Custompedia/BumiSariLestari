import type { Stage } from "@/features/export-process";

/** Thin line drawings, one per stage: a netted melon, a scale, a box, a ship. pathLength 1 so they can draw themselves. */
const PATHS: Record<Stage["id"], string[]> = {
  sorting: ["M12 5.5a8 8 0 1 0 0 16 8 8 0 0 0 0-16", "M12 5.5c-3 2-4.2 5-4.2 8s1.2 6 4.2 8", "M12 5.5c3 2 4.2 5 4.2 8s-1.2 6-4.2 8", "M4.6 10.5h14.8", "M4.6 16.5h14.8", "M12 5.5V4c0-1.2 1-2 2.6-2"],
  "quality-control": ["M12 3v18", "M7 21h10", "M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2", "m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z", "m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"],
  packing: ["M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73Z", "m3.3 7 8.7 5 8.7-5", "M12 22V12", "m7.5 4.27 9 5.15"],
  shipping: ["M12 10.2V14", "M12 2v3", "M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6", "M19.38 20A11.6 11.6 0 0 0 21 14l-8.19-3.64a2 2 0 0 0-1.62 0L3 14a11.6 11.6 0 0 0 2.81 7.76", "M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"],
};

export function StageIcon({ id, className }: { id: Stage["id"]; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={0.9} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[id].map((d) => (
        <path key={d} d={d} pathLength={1} className="journey-icon-line" />
      ))}
    </svg>
  );
}
