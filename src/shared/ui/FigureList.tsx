import type { FigureItem } from "@/shared/lib/figures";
import { cn } from "@/shared/lib/cn";
import { Placeholder } from "./Placeholder";

type Props = {
  items: FigureItem[];
  tone: "dark" | "light";
  placeholderLabel: string;
  columns?: 3 | 4;
  className?: string;
};

/**
 * Big numbers in a row, divided by hairlines. Values carry data-count so a
 * section's motion can count them up; placeholder values are data-static.
 */
export function FigureList({ items, tone, placeholderLabel, columns = 4, className }: Props) {
  const line = tone === "dark" ? "border-paper/20" : "border-forest/15";
  return (
    <dl className={cn("grid border-t sm:grid-cols-2", columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3", line, className)}>
      {items.map((f) => (
        <div key={f.id} className={cn("flex flex-col gap-2 py-8 sm:pr-6 lg:border-l lg:pl-6 lg:first:border-l-0 lg:first:pl-0", line)}>
          <dt className="order-2 text-[16px] font-bold">{f.label}</dt>
          <dd
            className={cn(
              "order-1 font-display text-[clamp(2.75rem,4.5vw,4rem)] leading-none tracking-[-0.02em]",
              tone === "dark" ? "text-sun" : "text-forest",
            )}
          >
            <span data-count data-static={f.placeholder ? "" : undefined}>
              {f.value}
            </span>
          </dd>
          {f.note && <dd className="order-3 text-[14px] opacity-75">{f.note}</dd>}
          {f.placeholder && (
            <dd className="order-4">
              <Placeholder label={placeholderLabel} tone={tone === "dark" ? "light" : "dark"} />
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
