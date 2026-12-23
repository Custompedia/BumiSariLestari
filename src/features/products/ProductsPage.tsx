import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { PageShell } from "@/features/shell";
import { CategoryChapter, DarkChapter } from "./sections/CategoryChapter";
import { CategoryIndex } from "./sections/CategoryIndex";
import { Flagship } from "./sections/Flagship";

/** All products (ref. Agrumea): the flagship products first, then one chapter per category. */
export function ProductsPage({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <PageShell lang={lang} t={t}>
      <Flagship lang={lang} t={t} />
      <CategoryIndex t={t} />
      <CategoryChapter category="fruits" lang={lang} t={t} />
      <CategoryChapter category="tubers" lang={lang} t={t} />
      <DarkChapter category="vegetables" lang={lang} t={t} />
    </PageShell>
  );
}
