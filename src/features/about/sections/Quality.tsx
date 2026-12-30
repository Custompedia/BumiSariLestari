import { getPageContent } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { editedFigures, localizeFigures } from "@/shared/lib/figures";
import { pick } from "@/shared/lib/localized";
import { BadgeCheck, Download } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { Placeholder } from "@/shared/ui/Placeholder";
import { certificatesOf, QUALITY_FIGURES, type Certificate } from "@/features/quality";
import { COLD } from "../data/figures";
import { ChapterHead } from "../components/ChapterHead";
import { Clip } from "../components/Clip";
import { QualityMotion } from "./Quality.motion";


/** What a buyer can check, one photo each and a film for the last; captions in the same order in about.certificates.checks. */
const CHECKS = ["about.quality.checks.0", "about.quality.checks.1", "about.quality.checks.2", null] as const;

function Document({ certificate: c, lang, t }: { certificate: Certificate; lang: Locale; t: Dictionary }) {
  const name = pick(c.name, lang);
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-forest/20 py-3.5 text-[16px] font-bold text-forest">
      <BadgeCheck className="size-5 text-leaf" />
      {c.href ? (
        <a href={c.href} target="_blank" rel="noopener noreferrer" aria-label={`${name}, ${t.about.certificates.download}`} className="inline-flex items-center gap-2 underline underline-offset-4">
          {name}
          <Download className="size-4" />
        </a>
      ) : (
        name
      )}
      {c.placeholder && <Placeholder label={t.placeholder.label} />}
    </li>
  );
}

/** Chapter III: the cold room across the screen, then photos of every check piling up between the documents and the numbers. */
export async function Quality({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.about.certificates;
  const content = await getPageContent();
  const certificates = certificatesOf(content);
  // the storage temperature already opens the chapter
  const figures = localizeFigures(editedFigures(content, QUALITY_FIGURES), lang).filter((f) => f.id !== "storage");
  return (
    <QualityMotion className="relative overflow-clip bg-paper-2">
      <div className="chapter-inner">
        <div className="quality-cold relative flex min-h-svh flex-col justify-center overflow-hidden bg-forest-deep py-28">
          <div className="quality-photo absolute inset-0">
            <Img {...content.photo("about.quality")} alt={s.imageAlt} sizes="max(100vw, 178vh)" className="size-full object-cover" />
          </div>
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgb(15_39_28/0.75)_0%,rgb(15_39_28/0.5)_40%,rgb(15_39_28/0.62)_70%,rgb(15_39_28/0.85)_100%)]" />
          <ChapterHead from={content.line("cold.from", COLD.from)} to={content.line("cold.to", COLD.to)} label={`${t.about.chapter} III`} title={s.title} tone="dark" />
          <p className="container-x relative mt-6 text-center text-[16px] text-paper/90 md:text-[18px]">{s.note}</p>
        </div>

        <div id="certificates" className="container-x grid gap-14 pb-28 pt-20 lg:grid-cols-[1fr_auto_1fr] lg:gap-12 lg:pb-[22svh] lg:pt-[14svh]">
          <div className="lg:sticky lg:top-[18svh] lg:self-start">
            <p className="max-w-[19ch] font-display text-[clamp(1.7rem,2.5vw,2.9rem)] leading-[1.12] tracking-[-0.02em] text-forest">{s.lede}</p>
            {certificates.length > 0 && (
              <ul className="mt-8 max-w-[24rem] list-none border-b border-forest/20 lg:mt-10">
                {certificates.map((c, i) => (
                  <Document key={i} certificate={c} lang={lang} t={t} />
                ))}
              </ul>
            )}
          </div>
          {/* gaps above the sheets, not below: a margin below would let go of a sheet before the last one lands */}
          <ol className="list-none">
            {s.checks.map((text, i) => {
              const photo = CHECKS[i];
              return (
                <li key={i} className={`quality-sheet sticky top-[calc(50svh-min(48vw,13rem))] mx-auto flex aspect-[3/4] w-[min(72vw,19.5rem)] flex-col overflow-hidden rounded-[4px] bg-paper shadow-[0_18px_44px_-22px_rgb(8_22_15/0.45)] lg:top-[calc(52svh-min(18vw,36svh))] lg:w-[min(27vw,54svh)] ${i ? "mt-[24svh] lg:mt-[34svh]" : ""}`}>
                  {photo ? (
                    <Img {...content.photo(photo)} alt="" sizes="(min-width: 1024px) 27vw, 72vw" className="min-h-0 w-full flex-1 object-cover" />
                  ) : (
                    <Clip src="/video/cold-room.mp4" poster="/video/cold-room.jpg" label={s.clipAlt} className="min-h-0 w-full flex-1 object-cover" />
                  )}
                  <p className="px-5 pb-5 pt-4 font-display text-[clamp(1.35rem,1.75vw,2rem)] leading-[1.1] tracking-[-0.015em] text-forest md:pt-5">{text}</p>
                </li>
              );
            })}
          </ol>
          <dl className="grid gap-10 max-lg:row-start-2 max-lg:grid-cols-2 lg:sticky lg:top-[18svh] lg:justify-items-end lg:gap-16 lg:self-start lg:text-right">
            {figures.map((f) => (
              <div key={f.id} className="flex flex-col gap-2">
                <dt className="order-2 text-[16px] font-bold text-forest">{f.label}</dt>
                <dd className="order-1 whitespace-nowrap pb-2 font-display text-[clamp(2.9rem,6.4vw,7rem)] leading-[0.95] tracking-[-0.04em] text-forest">{f.value}</dd>
                {f.note && <dd className="order-3 max-w-[15rem] text-[15px] text-muted">{f.note}</dd>}
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div aria-hidden="true" className="chapter-shade pointer-events-none absolute inset-0 bg-forest-deep opacity-0" />
    </QualityMotion>
  );
}
