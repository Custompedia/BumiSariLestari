import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

/** Four portrait cards in a row, two on phones (ref. Kinfolk, Stories). */
export function StoryGrid({ items, className }: { items: { key: string; card: ReactNode }[]; className?: string }) {
  return (
    <ul className={cn("grid list-none grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 md:gap-y-20 lg:grid-cols-4", className)}>
      {items.map((i) => (
        <li key={i.key} className="story-item">
          {i.card}
        </li>
      ))}
    </ul>
  );
}
