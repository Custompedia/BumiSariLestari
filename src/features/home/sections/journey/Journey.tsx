import Link from "next/link";
import { getPageContent } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { pick } from "@/shared/lib/localized";
import { ArrowRight } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { MultiLine } from "@/shared/ui/MultiLine";
import { Placeholder } from "@/shared/ui/Placeholder";
import { stagesOf } from "@/features/export-process";
import { JourneyMotion } from "./Journey.motion";
import { StageIcon } from "./StageIcon";
import { StagePanels } from "./StagePanels";

/**
 * 05 How We Work, on one screen (client feedback 26/12/2026: shorter, and about
 * the buyer). Four photos side by side, one open at a time; the open one says
 * what the stage means for the order. The long version is on About, chapter II.
 */
export async function Journey({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.home.journey;
  const stages = stagesOf(await getPageContent());
  return (
    <JourneyMotion id="the-journey" className="relative bg-paper">
      <div className="container-x flex flex-col gap-7 pb-16 pt-20 md:gap-8 md:py-24 lg:h-svh lg:max-h-[68rem] lg:min-h-[42rem] lg:gap-10 lg:pb-12 lg:pt-28">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-16">
          <div>
            <Kicker>{s.kicker}</Kicker>
            <h2 className="journey-title mt-4 text-balance font-display text-[clamp(2.2rem,min(5vw,9.5svh),6rem)] leading-[0.98] tracking-[-0.03em] text-forest">
              <MultiLine text={s.title} />
            </h2>
          </div>
          <div className="journey-soft mt-4 max-w-[25rem] lg:mt-0 lg:w-[20rem] lg:shrink-0 lg:pb-2 xl:w-[25rem]">
            <p className="text-[17px] leading-relaxed text-ink">{s.lede}</p>
            <Link href={`/${lang}/about#how-we-work`} className="group mt-3 inline-flex lg:mt-4 items-center gap-2 border-b-[1.5px] border-red pb-1 text-[15px] font-bold text-forest">
              {s.link}
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
        <StagePanels
          panels={stages.map((stage) => ({
            id: stage.id,
            title: pick(stage.title, lang),
            point: s.points[stage.id],
            text: pick(stage.text, lang),
            icon: <StageIcon id={stage.id} className="size-6 lg:size-7 xl:size-8" />,
            photo: <Img {...stage.photo} alt="" sizes="(min-width: 1024px) 58vw, 100vw" className="size-full object-cover" />,
            note: stage.placeholder ? <Placeholder label={t.placeholder.label} tone="light" className="mt-3" /> : null,
          }))}
        />
      </div>
    </JourneyMotion>
  );
}
