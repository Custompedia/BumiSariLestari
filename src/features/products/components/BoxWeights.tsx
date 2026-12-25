import type { Locale } from "@/shared/i18n/config";
import { boxWeights } from "../lib/queries";
import type { Product } from "../types";

/** The box weights these products ship in, as a row of circles. */
export function BoxWeights({ products, lang, label }: { products: readonly Product[]; lang: Locale; label: string }) {
  const weights = boxWeights(products, lang);
  if (!weights.length) return null;
  return (
    <div>
      <p className="text-[15px] font-semibold">{label}</p>
      <ul className="mt-4 flex list-none flex-wrap gap-2.5">
        {weights.map((weight) => (
          <li key={weight} className="grid size-[clamp(3.75rem,5.4vw,5.75rem)] place-items-center rounded-full border border-current font-display text-[clamp(1.15rem,1.7vw,1.8rem)] leading-none tracking-[-0.02em]">
            {weight}
          </li>
        ))}
      </ul>
    </div>
  );
}
