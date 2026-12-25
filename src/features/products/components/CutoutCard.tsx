import type { Locale } from "@/shared/i18n/config";
import { cn } from "@/shared/lib/cn";
import { pick } from "@/shared/lib/localized";
import { CardLink } from "@/shared/ui/CardLink";
import { Img } from "@/shared/ui/Img";
import type { Product } from "../types";

const GROUNDS = ["bg-[#cfe0cb]", "bg-[#ecd796]", "bg-paper-2", "bg-[#b9d3bd]"] as const;

type Props = {
  product: Product;
  /** Picks the colour of the ground. */
  index: number;
  lang: Locale;
  /** Sets the height or the proportions. */
  className: string;
};

/**
 * A product cut out on a coloured ground, a little larger than the card. Where
 * there is only an ordinary photo, that fills the card. All of it is the link.
 */
export function CutoutCard({ product: p, index, lang, className }: Props) {
  return (
    <CardLink data-cursor="view" href={`/${lang}/products/${p.slug}`} className={cn("product-tile group relative flex flex-col justify-end rounded-[22px] p-4 md:rounded-[28px] md:p-6", p.cutout ? cn("text-forest", GROUNDS[index % GROUNDS.length]) : "overflow-hidden bg-forest text-paper", className)}>
      {p.cutout ? (
        <span className="product-tile-photo relative -mx-1 mb-4 -mt-[14%] min-h-0 flex-1 md:-mx-2 md:mb-6">
          <Img src={p.cutout} alt="" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 90vw" className="absolute inset-0 size-full object-contain transition-transform duration-700 ease-out group-hover:-rotate-3 group-hover:scale-[1.07] group-focus-visible:scale-[1.07] motion-reduce:transform-none" />
        </span>
      ) : (
        p.image && (
          <>
            <Img src={p.image} alt="" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 90vw" className="tile-photo absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transform-none" />
            <span className="tile-shade absolute inset-x-0 bottom-0 h-3/5" />
          </>
        )
      )}
      <span className="relative font-display text-balance text-[clamp(1.35rem,2.3vw,2.7rem)] leading-[1.04] tracking-[-0.02em]">{pick(p.name, lang)}</span>
      <span className="relative mt-2 text-[14px] md:mt-2.5 md:text-[15px] leading-snug">
        {pick(p.size, lang)}
        <span className="block">{p.packing[0] && pick(p.packing[0].label, lang)}</span>
      </span>
    </CardLink>
  );
}
