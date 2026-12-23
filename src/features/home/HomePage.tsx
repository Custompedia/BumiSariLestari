import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { PageShell } from "@/features/shell";
import { Harvest } from "./sections/harvest/Harvest";
import { Journey } from "./sections/journey/Journey";
import { Land } from "./sections/land/Land";
import { LatestNews } from "./sections/news/LatestNews";
import { QualityProof } from "./sections/quality/QualityProof";
import { WhoWeAre } from "./sections/who/WhoWeAre";

/**
 * Home (spec §6, Revisi 1): six sections, then PageShell adds the footer
 * and the quote form in its modal. Surfaces: Land (forest-deep) → Who We Are (paper) →
 * Harvest (paper, then full-screen photos) → Quality (forest) → How We Work (paper)
 * → Latest News (full-screen photos) → footer (forest-deep).
 */
export function HomePage({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <PageShell lang={lang} t={t} overlayHeader>
      <Land t={t} />
      <WhoWeAre lang={lang} t={t} />
      <Harvest lang={lang} t={t} />
      <QualityProof lang={lang} t={t} />
      <Journey lang={lang} t={t} />
      <LatestNews lang={lang} t={t} />
    </PageShell>
  );
}
