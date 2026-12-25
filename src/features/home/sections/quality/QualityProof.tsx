import { getPageContent } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { editedFigures, localizeFigures } from "@/shared/lib/figures";
import { FigureList } from "@/shared/ui/FigureList";
import { Kicker } from "@/shared/ui/Kicker";
import { QUALITY_FIGURES } from "@/features/quality";
import { Opening } from "./Opening";
import { Panels } from "./Panels";
import { QualityProofMotion } from "./QualityProof.motion";

/**
 * 04 The Quality (ref. Marvell Tile & Stone, Profile): a still title over
 * changing photos, one large paragraph with the numbers behind it, then three
 * panels that stack: field, packing table, certificates.
 */
export async function QualityProof({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.home.quality;
  const figures = editedFigures(await getPageContent(), QUALITY_FIGURES);
  return (
    <QualityProofMotion id="the-quality" className="relative bg-forest text-paper">
      <Opening s={s} />
      {/* its own background: it rises over the photos (shared/motion/release.ts) */}
      <div className="quality-overview relative bg-forest">
        <div className="container-x py-24 md:py-40">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-32 lg:pt-4">
                <Kicker tone="sun" aria-hidden="true">
                  {s.kicker}
                </Kicker>
                <p className="mt-2 text-[15px] text-paper/85">{s.overview.label}</p>
              </div>
            </div>
            <p className="quality-statement font-display text-[clamp(2rem,4.6vw,5.5rem)] leading-[1.06] tracking-[-0.02em] lg:col-span-10">{s.overview.text}</p>
          </div>
          <FigureList items={localizeFigures(figures, lang)} tone="dark" columns={3} placeholderLabel={t.placeholder.label} className="mt-20 md:mt-28" />
        </div>
      </div>
      <Panels lang={lang} t={t} />
    </QualityProofMotion>
  );
}
