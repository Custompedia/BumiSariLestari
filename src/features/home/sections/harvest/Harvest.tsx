import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { ArrowRight } from "@/shared/ui/icons";
import { Kicker } from "@/shared/ui/Kicker";
import { MultiLine } from "@/shared/ui/MultiLine";
import { getFeaturedProducts } from "@/features/products";
import { CatalogueCard } from "./CatalogueCard";
import { HarvestMotion } from "./Harvest.motion";
import { HarvestPanel } from "./HarvestPanel";
import { SCENE } from "./scene";

/**
 * 03 The Harvest (ref. Floema): a large opening line, then one full-screen
 * photo per featured product. With motion the scene sticks and each photo
 * wipes over the last; without it the panels simply follow each other.
 */
export async function Harvest({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.home.harvest;
  const products = await getFeaturedProducts();
  return (
    <HarvestMotion id="the-harvest" className="relative bg-paper">
      <div className="harvest-intro flex min-h-[82svh] flex-col justify-center py-24">
        <div className="harvest-intro-in container-x">
          <Kicker>{s.kicker}</Kicker>
          <h2 className="harvest-title mt-6 font-display text-balance text-[clamp(2.25rem,6.6vw,8rem)] leading-[0.98] tracking-[-0.025em] text-forest">
            <MultiLine text={s.title} />
          </h2>
          <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-5 md:col-start-4">
              <p className="text-[17px] leading-relaxed text-muted md:text-[19px]">{s.lede}</p>
              <Link href={`/${lang}/products`} className="mt-6 inline-flex items-center gap-2 border-b-[1.5px] border-forest pb-1.5 text-[15px] font-bold text-forest">
                {t.actions.allProducts}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
      {products.length > 0 && (
        <div className="harvest-scene relative" style={{ "--screens": SCENE.screens(products.length) } as CSSProperties}>
          <div className="harvest-stage relative">
            {products.map((p, i) => (
              <HarvestPanel key={p.slug} product={p} index={i} total={products.length} lang={lang} t={t} />
            ))}
            <CatalogueCard t={t} covers={products.map((p) => p.image)} />
          </div>
        </div>
      )}
    </HarvestMotion>
  );
}
