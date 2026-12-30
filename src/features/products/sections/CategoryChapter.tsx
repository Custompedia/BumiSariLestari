import { getPageContent } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { fill } from "@/shared/lib/fill";
import { pick } from "@/shared/lib/localized";
import { Img } from "@/shared/ui/Img";
import { BoxWeights } from "../components/BoxWeights";
import { CategoryPhotos } from "../components/CategoryPhotos";
import { CutoutCard } from "../components/CutoutCard";
import { ProductTable } from "../components/ProductTable";
import { categoryPhotos, categoryText } from "../data/categories";
import { getProductsByCategory } from "../lib/queries";
import type { Category, Product } from "../types";
import { ChapterMotion } from "./CategoryChapter.motion";

type Props = { category: Category; lang: Locale; t: Dictionary };

const title = "text-center font-display text-[clamp(4.6rem,20vw,25rem)] leading-[0.86] tracking-[-0.05em]";
const text = "max-w-[34ch] font-display text-pretty text-[clamp(1.6rem,2.9vw,3.4rem)] leading-[1.12] tracking-[-0.02em]";

/** Products with a photo and those without, which go into a table; both start with the client's first priority. */
async function split(category: Category) {
  const all = (await getProductsByCategory(category)).sort((a, b) => a.priority - b.priority);
  return { all, shown: all.filter((p) => p.cutout ?? p.image), listed: all.filter((p) => !(p.cutout ?? p.image)) };
}

/** Columns that leave no gap in the last row where the count allows it; with 7, 11… cards the first is twice as wide. */
function gridOf(count: number) {
  if (count % 4 === 3) return { columns: "lg:grid-cols-4", wideFirst: true };
  if (count % 4 === 0) return { columns: "lg:grid-cols-4", wideFirst: false };
  return { columns: count % 5 === 0 ? "lg:grid-cols-5" : "lg:grid-cols-3", wideFirst: false };
}

function ProductGrid({ products, lang, className }: { products: readonly Product[]; lang: Locale; className?: string }) {
  const { columns, wideFirst } = gridOf(products.length);
  return (
    <ul className={cn("grid list-none grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 md:gap-y-14 lg:gap-x-6 lg:gap-y-20", columns, className)}>
      {products.map((p, i) => (
        <li key={p.slug} className={cn("chapter-tile", wideFirst && i === 0 && "col-span-2")}>
          <CutoutCard product={p} index={i} lang={lang} className={wideFirst && i === 0 ? "h-full min-h-[22rem]" : "aspect-[3/4.6] md:aspect-[4/5]"} />
        </li>
      ))}
    </ul>
  );
}

/**
 * One category (ref. Agrumea, dispensa): its name across the page, photos of its
 * products that slide over it, what it is and the boxes it ships in, then the products.
 */
export async function CategoryChapter({ category, lang, t }: Props) {
  const s = t.productsPage;
  const [{ all, shown, listed }, content] = await Promise.all([split(category), getPageContent()]);
  return (
    <ChapterMotion id={category} className={cn("relative scroll-mt-0 overflow-x-clip pb-28 pt-20 text-forest outline-none md:pb-44 md:pt-32", category === "tubers" ? "bg-leaf-soft" : "bg-paper")}>
      <h2 className={cn(title, "chapter-title")}>{t.categories[category]}</h2>
      <div className="container-x">
        <CategoryPhotos photos={categoryPhotos(content, category)} alts={s.photos[category]} />
        <div className="mt-14 grid gap-12 md:mt-24 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end lg:gap-20">
          <p className={text}>{pick(categoryText(content, category), lang)}</p>
          <BoxWeights products={all} lang={lang} label={s.boxes} />
        </div>
        <ProductGrid products={shown} lang={lang} className="mt-20 md:mt-32" />
        {listed.length > 0 && (
          <div className="mt-24 md:mt-36">
            <ProductTable products={listed} caption={fill(s.more, { category: t.categories[category].toLowerCase() })} lang={lang} t={t} />
          </div>
        )}
      </div>
    </ChapterMotion>
  );
}

/** The last category on a dark ground: its photo fills the screen and stays while the list slides over it. */
export async function DarkChapter({ category, lang, t }: Props) {
  const s = t.productsPage;
  const [{ all, shown, listed }, content] = await Promise.all([split(category), getPageContent()]);
  const [photo] = categoryPhotos(content, category);
  const table = listed.length > 0 && <ProductTable products={listed} caption={fill(s.more, { category: t.categories[category].toLowerCase() })} lang={lang} t={t} />;
  return (
    <section id={category} className="relative bg-forest-deep text-paper outline-none">
      <div className="sticky top-0 grid h-svh place-items-center overflow-hidden">
        <Img {...photo} alt={s.photos[category][0]} sizes="max(100vw, 75vh)" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_50%,rgb(15_39_28/0.62)_0%,rgb(15_39_28/0.25)_100%)]" />
        <h2 className={cn(title, "relative")}>{t.categories[category]}</h2>
      </div>
      <div className="relative bg-forest-deep pb-28 pt-20 md:pb-44 md:pt-32">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end lg:gap-20">
            <p className={text}>{pick(categoryText(content, category), lang)}</p>
            <BoxWeights products={all} lang={lang} label={s.boxesMixed} />
          </div>
          {/* one or two cards stand beside the table, more get a grid of their own */}
          {!table || shown.length > 2 ? (
            <>
              <ProductGrid products={shown} lang={lang} className="mt-24 md:mt-36" />
              {table && <div className="mt-24 md:mt-36">{table}</div>}
            </>
          ) : (
            <div className="mt-20 grid gap-16 md:mt-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-20">
              <ul className="grid list-none gap-6 self-start sm:max-lg:max-w-[24rem] lg:sticky lg:top-32">
                {shown.map((p, i) => (
                  <li key={p.slug}>
                    <CutoutCard product={p} index={i + 1} lang={lang} className="aspect-[4/5]" />
                  </li>
                ))}
              </ul>
              {table}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
