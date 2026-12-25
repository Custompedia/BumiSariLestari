import { getPageContent } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { editedFigures, localizeFigures } from "@/shared/lib/figures";
import { Img } from "@/shared/ui/Img";
import { Placeholder } from "@/shared/ui/Placeholder";
import { ChapterHead } from "../components/ChapterHead";
import { SCALE_FIGURES } from "../data/figures";
import { FarmersMotion } from "./Farmers.motion";

/** Chapter I: the growers, told with photos of different sizes that pass at their own pace. */
export async function Farmers({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.about.farmers;
  const content = await getPageContent();
  return (
    <FarmersMotion id="farmers" className="relative overflow-clip bg-paper">
      <div className="chapter-inner pb-28 pt-24 md:pb-44 md:pt-36">
        <ChapterHead from={s.from} to={s.to} label={`${t.about.chapter} I`} title={s.title} tone="light" />

        <div className="container-x relative mt-16 md:mt-24">
          <div className="grid grid-cols-6 items-start gap-x-4 gap-y-10 md:grid-cols-12 md:gap-x-6">
            <figure className="col-span-4 md:col-span-3 md:col-start-1 md:mt-[16vw]" data-drift="0.07">
              <Img {...content.photo("about.farmers.field")} alt={s.fieldAlt} sizes="(min-width: 768px) 25vw, 66vw" className="aspect-[4/5] w-full object-cover" />
              <figcaption className="mt-3 text-[14px] leading-snug text-muted">{s.fieldAlt}</figcaption>
            </figure>
            <figure className="col-span-6 md:col-span-8 md:col-start-5 md:-mr-10 xl:-mr-14">
              <div className="overflow-hidden">
                <Img {...content.photo("about.farmers.farmers")} alt={s.farmersAlt} sizes="(min-width: 768px) 66vw, 100vw" className="farmers-photo aspect-[4/3] w-full object-cover" />
              </div>
            </figure>
          </div>

          <div className="mt-16 grid gap-6 text-[17px] leading-relaxed md:mt-24 md:grid-cols-12 md:gap-x-6 md:text-[18px]">
            <p className="farmers-soft text-muted md:col-span-2 md:col-start-3">({s.label})</p>
            <p className="farmers-soft md:col-span-4">{s.text}</p>
            <p className="farmers-soft md:col-span-4 lg:col-span-3">{s.more}</p>
          </div>
        </div>

        {/* three heaps, bottom lines apart, running off both sides of the page */}
        <div className="mt-20 grid grid-cols-6 items-end gap-3 md:mt-32 md:grid-cols-[1.55fr_0.8fr_1fr] md:gap-4">
          <Img {...content.photo("about.farmers.watermelon")} alt={s.watermelonAlt} sizes="(min-width: 768px) 46vw, 100vw" className="col-span-6 aspect-[3/2] w-full object-cover md:col-span-1" />
          <div className="col-span-3 md:col-span-1 md:mb-[-7vw]" data-drift="0.05">
            <Img {...content.photo("about.farmers.salak")} alt={s.salakAlt} sizes="(min-width: 768px) 24vw, 50vw" className="aspect-[4/5] w-full object-cover" />
          </div>
          <div className="col-span-3 md:col-span-1 md:mb-[5vw]" data-drift="-0.05">
            <Img {...content.photo("about.farmers.pineapple")} alt={s.pineappleAlt} sizes="(min-width: 768px) 30vw, 50vw" className="aspect-square w-full object-cover" />
          </div>
        </div>

        <figure className="container-x mt-24 grid items-end gap-6 md:mt-56 md:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)]">
          <figcaption className="max-md:order-2">
            <span className="farmers-soft block font-display text-[clamp(1.7rem,2.5vw,2.9rem)] leading-[1.12] tracking-[-0.02em] text-forest">{s.mural}</span>
            <span className="farmers-soft mt-4 block max-w-[20rem] text-[15px] leading-relaxed text-muted">{s.muralNote}</span>
          </figcaption>
          <div className="overflow-hidden md:-mr-10 xl:-mr-14">
            <Img {...content.photo("about.farmers.mural")} alt={s.muralAlt} sizes="(min-width: 768px) 72vw, 100vw" className="farmers-mural aspect-[16/9] w-full object-cover" />
          </div>
        </figure>

        <dl className="container-x mt-24 grid gap-10 md:mt-40 md:grid-cols-3 md:gap-6">
          {localizeFigures(editedFigures(content, SCALE_FIGURES), lang).map((f, i) => (
            <div key={f.id} className={`farmers-soft flex flex-col gap-2 ${["", "md:mt-14 md:text-center md:items-center", "md:mt-28 md:items-end md:text-right"][i]}`}>
              <dt className="order-2 text-[16px] font-bold text-forest">{f.label}</dt>
              <dd className="order-1 font-display text-[clamp(3.5rem,8vw,9rem)] leading-[0.95] tracking-[-0.04em] text-forest">{f.value}</dd>
              {f.note && <dd className="order-3 max-w-[20rem] text-[15px] text-muted">{f.note}</dd>}
              {f.placeholder && (
                <dd className="order-4">
                  <Placeholder label={t.placeholder.label} />
                </dd>
              )}
            </div>
          ))}
        </dl>
      </div>
      <div aria-hidden="true" className="chapter-shade pointer-events-none absolute inset-0 bg-forest-deep opacity-0" />
    </FarmersMotion>
  );
}
