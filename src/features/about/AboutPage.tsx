import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { PageShell } from "@/features/shell";
import { Crew } from "./sections/Crew";
import { Farmers } from "./sections/Farmers";
import { Goals } from "./sections/Goals";
import { Markets } from "./sections/Markets";
import { Opening } from "./sections/Opening";
import { Quality } from "./sections/Quality";
import { Work } from "./sections/Work";

/**
 * About Us (spec §6): the way of the harvest in four chapters, farm to crate,
 * crate to carton, 8 to 10 degrees, Java to the world (ref. Delta Cafés
 * History). Every chapter slides over the one before it.
 */
export function AboutPage({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <PageShell lang={lang} t={t} overlayHeader>
      <Opening t={t} />
      <Crew t={t} />
      <Farmers lang={lang} t={t} />
      <Work lang={lang} t={t} />
      <Quality lang={lang} t={t} />
      <Markets lang={lang} t={t} />
      <Goals lang={lang} t={t} />
    </PageShell>
  );
}
