import type { CSSProperties } from "react";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { fill } from "@/shared/lib/fill";
import { pick } from "@/shared/lib/localized";
import { ArrowRight } from "@/shared/ui/icons";
import { CardLink } from "@/shared/ui/CardLink";
import { Img } from "@/shared/ui/Img";
import type { ImageSource } from "@/shared/ui/image-source";
import { Kicker } from "@/shared/ui/Kicker";
import { Placeholder } from "@/shared/ui/Placeholder";
import { priceText, productSpec, type Product } from "@/features/products";

type Props = { product: Product & { image: ImageSource }; index: number; total: number; lang: Locale; t: Dictionary };

const two = (n: number) => String(n).padStart(2, "0");

/**
 * One full-screen product: photo, chapter mark, name, packing and season, one
 * link. The copy sits at the same height in every panel, so a panel wiping
 * over the previous one swaps the words along its edge.
 */
export function HarvestPanel({ product: p, index, total, lang, t }: Props) {
  const s = t.home.harvest;
  const name = pick(p.name, lang);
  return (
    <article className="harvest-panel relative h-svh min-h-[35rem] overflow-hidden bg-forest-deep text-paper">
      <div className="harvest-photo absolute inset-0">
        <Img
          src={p.wide?.src ?? p.image}
          alt=""
          sizes="max(100vw, 75vh)"
          className="harvest-img size-full object-cover"
          style={{ objectPosition: p.wide?.focus }}
        />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(15_39_28/0.3)_0%,rgb(15_39_28/0.12)_30%,rgb(15_39_28/0.35)_60%,rgb(15_39_28/0.7)_100%)]" />
      <div className="absolute inset-0 bg-forest-deep/50 md:bg-transparent md:bg-[linear-gradient(90deg,rgb(15_39_28/0.58)_0%,rgb(15_39_28/0.4)_55%,transparent_100%)]" />
      <div className="harvest-shade absolute inset-0 bg-forest-deep opacity-0" />

      <div className="absolute inset-x-0 top-[34%] md:top-[40%]">
        <div className="h-px bg-paper/35">
          <div className="harvest-fill h-full origin-left bg-paper" style={{ "--own": (index + 1) / total } as CSSProperties} />
        </div>
        <div className="container-x grid gap-x-8 pt-5 md:grid-cols-12 md:pt-6">
          <div className="flex items-baseline justify-between text-[14px] font-semibold md:col-span-3 md:block">
            <Kicker tone="bright" className="whitespace-nowrap md:mb-2.5">
              {s.kicker}
            </Kicker>
            <p className="tabular-nums">
              {two(index + 1)} <span className="text-paper/85">/ {two(total)}</span>
            </p>
          </div>
          <div className="mt-6 md:col-span-9 md:mt-0">
            <span className="inline-flex rounded-full bg-paper px-3 py-1.5 text-[12px] font-bold leading-none text-forest">{t.categories[p.category]}</span>
            <h3 className="harvest-name mt-4 max-w-[9em] font-display text-[clamp(3.25rem,min(9vw,17svh),9.5rem)] leading-[0.94] tracking-[-0.025em]">{name}</h3>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 md:mt-7">
              <p className="text-[16px] font-semibold md:text-[18px]">
                {productSpec(p, lang, t.products.yearRound)}
                {p.price && ` · ${priceText(p.price, lang, t.products.price)}`}
              </p>
              {p.placeholder && <Placeholder label={t.placeholder.label} tone="light" />}
            </div>
            <CardLink
              href={`/${lang}/products/${p.slug}`}
              className="group mt-6 inline-flex items-center gap-3 rounded-full bg-paper py-2 pl-6 pr-2 text-[15px] font-bold text-forest transition-colors duration-200 hover:bg-white md:mt-8"
            >
              {fill(s.see, { name })}
              <span className="grid size-10 place-items-center rounded-full bg-forest text-paper">
                <ArrowRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </CardLink>
          </div>
        </div>
      </div>
    </article>
  );
}
