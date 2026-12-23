import Link from "next/link";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { fill } from "@/shared/lib/fill";
import { pick } from "@/shared/lib/localized";
import { ArrowRight } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { Placeholder } from "@/shared/ui/Placeholder";
import type { Stage } from "@/features/export-process";
import { StageIcon } from "./StageIcon";

/**
 * One stage on its own wide photo. With motion on, the card is a window: the
 * photo stands still on the screen and the card moves over it (.journey-live in
 * globals.css). The route line runs between the photo
 * (below z-1) and the words (z-2), in the lanes of geometry.ts: around title and
 * icon on wide screens, around the icon and down the right edge on phones.
 * Keep the card itself free of transforms, or the line can no longer pass
 * between its layers.
 */
export function StageCard({ stage, index, lang, t }: { stage: Stage; index: number; lang: Locale; t: Dictionary }) {
  const s = t.home.journey;
  const title = pick(stage.title, lang);
  return (
    <li data-route-card className="journey-card relative h-[39rem] text-paper lg:h-[clamp(31rem,80svh,46rem)]">
      <div className="journey-window absolute inset-0 overflow-hidden rounded-[20px] bg-forest-deep lg:rounded-[32px]">
        <Img src={stage.image} alt="" sizes="(min-width: 1024px) 115vw, (min-width: 768px) 240vw, 385vw" className="journey-photo size-full object-cover" style={{ objectPosition: stage.focus }} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(15_39_28/0.76)_0%,rgb(15_39_28/0.5)_16%,rgb(15_39_28/0.5)_34%,rgb(15_39_28/0.86)_62%)] lg:bg-[linear-gradient(180deg,rgb(15_39_28/0.6)_0%,transparent_22%),linear-gradient(90deg,rgb(15_39_28/0.72)_0%,rgb(15_39_28/0.42)_45%,rgb(15_39_28/0.78)_85%)]" />
      </div>

      <div className="relative z-[2] flex h-full flex-col p-5 pr-14 md:p-8 md:pr-24 lg:block lg:p-0">
        <div aria-hidden="true" className="journey-label lg:absolute lg:inset-x-0 lg:top-[6%] lg:text-center">
          <Kicker tone="bright">{s.kicker}</Kicker>
        </div>
        <StageIcon id={stage.id} className="journey-icon absolute left-[52.5%] top-[28%] size-20 -translate-x-1/2 -translate-y-1/2 lg:left-[51%] lg:top-[45.5%] lg:size-28" />
        <div className="mt-auto lg:absolute lg:left-[5%] lg:top-[45.5%] lg:mt-0 lg:w-[40%] lg:-translate-y-1/2">
          <span aria-hidden="true" className="journey-soft block font-display text-[20px] leading-none text-sun lg:text-[26px]">
            0{index + 1}
          </span>
          <h3 className="journey-stage-title mt-2 font-display text-[clamp(2.5rem,min(6.6vw,12svh),7rem)] leading-[0.95] tracking-[-0.025em] lg:mt-4">{title}</h3>
        </div>
        <div className="journey-soft mt-3 lg:absolute lg:left-[73%] lg:right-[4%] lg:top-[45.5%] lg:mt-0 lg:-translate-y-1/2">
          <p className="max-w-[30rem] text-[16px] leading-relaxed xl:text-[18px]">{pick(stage.text, lang)}</p>
          {stage.placeholder && <Placeholder label={t.placeholder.label} tone="light" className="mt-3" />}
        </div>
        <Link
          href={`/${lang}/about#${stage.id}`}
          className="group mt-5 inline-flex w-fit items-center gap-3 rounded-full bg-paper py-1.5 pl-5 pr-1.5 text-[15px] font-bold text-forest transition-colors duration-200 hover:bg-white lg:absolute lg:bottom-[6.5%] lg:left-1/2 lg:mt-0 lg:-translate-x-1/2"
        >
          {fill(s.more, { stage: title })}
          <span className="grid size-9 place-items-center rounded-full bg-forest text-paper">
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>
    </li>
  );
}
