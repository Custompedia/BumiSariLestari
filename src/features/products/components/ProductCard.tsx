import { Sprout } from "@/shared/layout/Sprout";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { pick } from "@/shared/lib/localized";
import { ArrowUpRight } from "@/shared/ui/icons";
import { CardLink } from "@/shared/ui/CardLink";
import { Img } from "@/shared/ui/Img";
import { Placeholder } from "@/shared/ui/Placeholder";
import { priceText } from "../lib/price";
import { productSpec } from "../lib/queries";
import type { Product } from "../types";

type Props = {
  product: Product;
  lang: Locale;
  t: Pick<Dictionary, "categories" | "products" | "placeholder">;
  className?: string;
};

/** Product photo, name, packing, season and indicative price; links to the product page. */
export function ProductCard({ product: p, lang, t, className }: Props) {
  const name = pick(p.name, lang);
  return (
    <article className={cn("group", className)}>
      <CardLink href={`/${lang}/products/${p.slug}`} className="block">
        <div data-cursor="view" className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-leaf-soft">
          {p.cutout ? (
            <Img
              src={p.cutout}
              alt=""
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
              className="size-full object-contain p-[9%] pt-[18%] transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
            />
          ) : p.image ? (
            <Img
              src={p.image}
              alt=""
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
              className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
            />
          ) : (
            <>
              <Sprout className="absolute inset-0 m-auto w-2/5 text-forest/30" />
              <span className="absolute inset-x-4 bottom-4 text-center text-[14px] text-ink">{t.products.noPhoto}</span>
            </>
          )}
          <span className="absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1.5 text-[12px] font-bold text-forest">{t.categories[p.category]}</span>
        </div>
        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-[28px] leading-tight text-forest">{name}</h3>
            <p className="mt-1.5 text-[14px] text-muted">{productSpec(p, lang, t.products.yearRound)}</p>
            <p className="mt-1 text-[14px] font-bold text-forest">{priceText(p.price, lang, t.products.price)}</p>
            {p.placeholder && <Placeholder label={t.placeholder.label} className="mt-3" />}
          </div>
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-forest/70 text-forest transition-colors group-hover:bg-forest group-hover:text-paper">
            <ArrowUpRight className="size-[18px]" />
          </span>
        </div>
      </CardLink>
    </article>
  );
}
