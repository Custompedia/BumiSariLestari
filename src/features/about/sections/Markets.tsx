import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { WorldMap } from "@/features/markets";
import { MultiLine } from "@/shared/ui/MultiLine";
import { ChapterHead } from "../components/ChapterHead";
import { MarketsMotion } from "./Markets.motion";

/** Chapter IV: where the harvest goes, on a drawn map as wide as the screen with the title over its top left corner. */
export function Markets({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.about.markets;
  return (
    <MarketsMotion id="markets" className="relative overflow-clip bg-forest text-paper">
      <div className="chapter-inner pb-16 pt-24 md:pb-20 md:pt-36">
        <ChapterHead from={s.from} to={s.to} label={`${t.about.chapter} IV`} tone="dark" />
        <div className="relative mt-16 lg:mt-24">
          <div className="container-x relative z-10 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0">
            <h2 className="chapter-title font-display text-[clamp(2.6rem,5.6vw,7.25rem)] leading-[1] tracking-[-0.035em]">
              <MultiLine text={s.title} />
            </h2>
            <p className="mt-6 max-w-[24rem] text-[17px] leading-relaxed lg:mt-[1.6vw] lg:max-w-[min(24rem,27vw)] md:text-[18px]">
              {/* its own ground, so no coastline runs through the words */}
              <span className="bg-forest box-decoration-clone py-1 lg:pr-2">{s.text}</span>
            </p>
          </div>
          <div className="mt-12 lg:mt-0 lg:pt-[5vw]">
            <WorldMap lang={lang} labels={t.worldMap} placeholderLabel={t.placeholder.label} />
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="chapter-shade pointer-events-none absolute inset-0 bg-forest-deep opacity-0" />
    </MarketsMotion>
  );
}
