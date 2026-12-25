import { getPageContent } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { Kicker } from "@/shared/ui/Kicker";
import { MultiLine } from "@/shared/ui/MultiLine";
import { stagesOf } from "@/features/export-process";
import { JourneyMotion } from "./Journey.motion";
import { Route } from "./Route";
import { StageCard } from "./StageCard";

/**
 * 05 How We Work (ref. Delta Cafés, Coffee Cycle): a centred title, then one
 * wide photo card per stage. Route.tsx draws the line that starts under the
 * title, winds through the cards and ends at the ship of the last one.
 */
export async function Journey({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.home.journey;
  const stages = stagesOf(await getPageContent());
  return (
    <JourneyMotion id="the-journey" className="relative isolate bg-paper">
      <div className="container-x pt-24 text-center md:pt-36">
        <Kicker>{s.kicker}</Kicker>
        <h2 className="journey-title mt-6 font-display text-balance text-[clamp(2.5rem,8vw,9rem)] leading-[0.96] tracking-[-0.03em] text-forest">
          <MultiLine text={s.title} />
        </h2>
        <p className="journey-soft mx-auto mt-7 max-w-[34rem] text-[17px] leading-relaxed text-ink md:mt-9 md:text-[19px]">{s.lede}</p>
        <span data-route-start aria-hidden="true" className="mx-auto mt-8 block size-0 md:mt-10" />
      </div>
      <ol className="container-x grid list-none gap-10 pb-20 pt-24 md:gap-16 md:pb-28 md:pt-32">
        {stages.map((stage, i) => (
          <StageCard key={stage.id} stage={stage} index={i} lang={lang} t={t} />
        ))}
      </ol>
      <Route />
    </JourneyMotion>
  );
}
