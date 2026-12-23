import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { Img } from "@/shared/ui/Img";
import { CategoryLink } from "../components/CategoryLink";
import { CATEGORY_LOOK, PAGE_ORDER } from "../data/categories";
import { getProductsByCategory } from "../lib/queries";

/** What there is, by category, on the green the hill ends in. Each name leads to its part of the page. */
export function CategoryIndex({ t }: { t: Dictionary }) {
  const s = t.productsPage;
  return (
    <nav aria-label={s.indexLabel} className="wheel-next relative bg-forest pb-24 pt-20 text-paper md:pb-36 md:pt-[9vw]">
      <ul className="container-x relative z-10 flex list-none flex-col items-center gap-y-2 md:gap-y-4">
        {PAGE_ORDER.map((category) => (
          <li key={category}>
            <CategoryLink category={category} className="group flex items-center gap-[0.18em] font-display text-[clamp(3.2rem,10vw,11.5rem)] leading-none tracking-[-0.04em]">
              <span>{t.categories[category]}</span>
              <span className="block size-[0.85em] shrink-0 transition-transform duration-700 ease-out group-hover:rotate-[14deg] group-hover:scale-[1.18] motion-reduce:transform-none">
                <Img src={CATEGORY_LOOK[category].cutout} alt="" sizes="(min-width: 768px) 10vw, 60px" className="size-full object-contain" />
              </span>
              <span className="self-start pt-[0.35em] font-sans text-[clamp(15px,1.3vw,22px)] font-bold tracking-normal text-sun">{getProductsByCategory(category).length}</span>
            </CategoryLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
