import Link from "next/link";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { Sprout } from "@/shared/layout/Sprout";
import { fill } from "@/shared/lib/fill";
import { pick } from "@/shared/lib/localized";
import { ArrowRight } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { Placeholder } from "@/shared/ui/Placeholder";
import { AddToCart } from "@/features/cart";
import { PageShell } from "@/features/shell";
import { HarvestCalendar } from "./components/HarvestCalendar";
import { PackingTable } from "./components/PackingTable";
import { ProductCard } from "./components/ProductCard";
import { priceText } from "./lib/price";
import { getRelatedProducts, rangeText } from "./lib/queries";
import { ProductMotion } from "./ProductDetailPage.motion";
import type { Product } from "./types";

const RELATED = 4;
const blockTitle = "font-display text-[clamp(1.9rem,2.8vw,3rem)] leading-none tracking-[-0.02em] text-forest";

/**
 * One product (ref. Agrumea): the photo fills the right half and stays while
 * name, price, specifications and packing pass on the left. Products go into
 * the cart here; the tab on the right edge (phones: the bottom bar) asks for a
 * quote for what is in it.
 */
export async function ProductDetailPage({ product: p, lang, t }: { product: Product; lang: Locale; t: Dictionary }) {
  const s = t.productDetail;
  const photo = p.wide?.src ?? p.image;
  const { add, update, view, added, invalid, less, more } = t.cart;
  const cart = { add, update, view, added, invalid, less, more, quantity: t.inquiry.fields.quantity, unit: t.inquiry.fields.unit, units: t.inquiry.units };
  const specs = [
    { label: s.specs.size, value: pick(p.size, lang) },
    { label: s.specs.storage, value: [`${rangeText(p.storageC, lang)}°C`, p.storageNote && pick(p.storageNote, lang)].filter(Boolean).join(", ") },
    { label: s.specs.shelfLife, value: fill(s.days, { count: p.shelfLifeDays }) },
    { label: s.specs.shipping, value: s.specs.sea },
  ];
  const related = await getRelatedProducts(p, RELATED);
  return (
    <PageShell lang={lang} t={t} inquiryProducts={[p.slug]}>
      <ProductMotion className="bg-paper pt-20 lg:grid lg:grid-cols-2">
        <div className="relative h-[54svh] overflow-hidden bg-leaf-soft lg:sticky lg:top-20 lg:order-last lg:h-[calc(100svh-5rem)]">
          {photo ? (
            <Img src={photo} alt={pick(p.name, lang)} loading="eager" fetchPriority="high" sizes="(min-width: 1024px) max(50vw, 80vh), 100vw" className="product-photo size-full object-cover" style={{ objectPosition: p.wide?.focus }} />
          ) : p.cutout ? (
            <Img src={p.cutout} alt={pick(p.name, lang)} loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 50vw, 100vw" className="product-photo size-full object-contain p-[13%]" />
          ) : (
            <div className="grid size-full place-content-center justify-items-center gap-8 text-forest">
              <Sprout className="product-photo w-[min(46vw,20rem)] lg:w-[min(24vw,24rem)]" />
              <p className="text-[15px] font-semibold">{t.products.noPhoto}</p>
            </div>
          )}
        </div>
        <div className="px-5 md:px-10 xl:pl-14 min-[1920px]:pl-[calc((100vw-1920px)/2+3.5rem)]">
          <div className="flex flex-col justify-between gap-14 pb-16 pt-10 md:pt-14 lg:min-h-[calc(100svh-5rem)] lg:pb-14">
            <Link data-intro href={`/${lang}/products`} className="product-fade group -my-2.5 inline-flex w-fit items-center gap-2 py-2.5 text-[15px] font-bold text-forest">
              <ArrowRight className="size-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
              {s.back}
            </Link>
            <div>
              <Kicker data-intro className="product-fade">
                {t.categories[p.category]}
              </Kicker>
              <h1 data-intro className="product-title mt-5 font-display text-balance text-[clamp(3.1rem,7vw,8.5rem)] leading-[0.94] tracking-[-0.035em] text-forest">
                {pick(p.name, lang)}
              </h1>
              <p data-intro className="product-fade mt-7 max-w-[32rem] text-[17px] leading-relaxed md:text-[19px]">
                {pick(p.summary, lang)}
              </p>
            </div>
            <div data-intro className="product-fade border-t border-forest/25 pt-5">
              <p className="text-[14px] font-semibold text-muted">{s.price}</p>
              <p className="mt-1.5 font-display text-[clamp(1.5rem,2.2vw,2.25rem)] leading-tight text-forest">{priceText(p.price, lang, t.products.price)}</p>
              {p.price && <p className="mt-2 text-[14px] text-muted">{t.products.price.indicativeNote}</p>}
              <div className="mt-6">
                <AddToCart slug={p.slug} name={pick(p.name, lang)} t={cart} />
              </div>
            </div>
          </div>

          <div className="product-block pb-20 md:pb-24">
            <h2 className={blockTitle}>{s.specsTitle}</h2>
            <dl className="mt-8">
              {specs.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-6 border-t border-forest/25 py-4 last:border-b">
                  <dt className="text-[16px] text-muted">{row.label}</dt>
                  <dd className="text-right text-[17px] font-bold text-forest">{row.value}</dd>
                </div>
              ))}
            </dl>
            {p.placeholder && <Placeholder label={t.placeholder.label} className="mt-5" />}
          </div>

          {p.packing.length > 0 && (
            <div className="product-block pb-24 md:pb-32">
              <h2 className={blockTitle}>{s.packingTitle}</h2>
              <div className="mt-8">
                <PackingTable product={p} lang={lang} t={t} />
              </div>
            </div>
          )}
        </div>
      </ProductMotion>

      {p.harvestMonths.length > 0 && <HarvestCalendar months={p.harvestMonths} lang={lang} t={t} />}

      {related.length > 0 && (
        <section className="relative bg-paper-2 py-20 md:py-32">
          <div className="container-x">
            <h2 className="font-display text-balance text-[clamp(2.5rem,6vw,6rem)] leading-none tracking-[-0.03em] text-forest">{s.related}</h2>
            <ul className="mt-10 grid list-none gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-14 xl:grid-cols-4">
              {related.map((other) => (
                <li key={other.slug} className="max-sm:nth-[n+3]:hidden">
                  <ProductCard product={other} lang={lang} t={t} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </PageShell>
  );
}
