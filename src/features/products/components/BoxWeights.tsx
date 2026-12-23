import type { Locale } from "@/shared/i18n/config";
import { getBoxWeights } from "../lib/queries";
import type { Category } from "../types";

/** The box weights a category ships in, as a row of circles. */
export function BoxWeights({ category, lang, label }: { category: Category; lang: Locale; label: string }) {
  return (
    <div>
      <p className="text-[15px] font-semibold">{label}</p>
      <ul className="mt-4 flex list-none flex-wrap gap-2.5">
        {getBoxWeights(category, lang).map((weight) => (
          <li key={weight} className="grid size-[clamp(3.75rem,5.4vw,5.75rem)] place-items-center rounded-full border border-current font-display text-[clamp(1.15rem,1.7vw,1.8rem)] leading-none tracking-[-0.02em]">
            {weight}
          </li>
        ))}
      </ul>
    </div>
  );
}
