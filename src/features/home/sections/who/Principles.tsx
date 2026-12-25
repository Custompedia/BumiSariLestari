import type { CSSProperties } from "react";
import { getPageContent } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { localizeFigures } from "@/shared/lib/figures";
import { pick } from "@/shared/lib/localized";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { MultiLine } from "@/shared/ui/MultiLine";
import { Placeholder } from "@/shared/ui/Placeholder";
import { principlesOf } from "@/features/about";
import { ChapterNav } from "./ChapterNav";
import { PER_UNIT, sceneLength } from "./chapters";
import { RING } from "./floats";

const SURFACES = ["bg-paper-2", "bg-leaf-soft", "bg-sun", "bg-paper"];

/**
 * Four cards about what the company stands by (ref. Delta Cafés "Principles").
 * On desktop the stage sticks and the cards stack over a ring of produce; phones
 * stack them with sticky positioning; without motion they are a plain grid.
 */
export async function Principles({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.home.whoWeAre;
  const principles = principlesOf(await getPageContent());
  return (
    <div className="who-scene" style={{ "--screens": PER_UNIT * sceneLength(principles.length) } as CSSProperties}>
      <div className="who-stage relative bg-forest pb-24 text-paper">
        <div className="who-head relative grid min-h-[86svh] place-items-center">
          <div aria-hidden="true" className="who-ring absolute inset-x-0 bottom-[4%] top-[10%] mx-auto max-w-[84rem]">
            {RING.map((item, i) => (
              <span
                key={i}
                className={cn("who-ring-item absolute w-[clamp(3.25rem,6.4vw,6.5rem)] -translate-x-1/2 -translate-y-1/2", i % 2 === 1 && "max-md:hidden")}
                style={{ left: item.left, top: item.top }}
              >
                <Img src={item.src} alt="" sizes="104px" className="w-full" style={{ rotate: `${item.tilt}deg` }} />
              </span>
            ))}
          </div>
          <div className="who-stage-title relative px-6 text-center">
            <Kicker tone="sun" aria-hidden="true" className="mb-5">
              {s.kicker}
            </Kicker>
            <h3 className="font-display text-[clamp(1.9rem,8.6vw,2.5rem)] md:text-[clamp(2.5rem,5vw,4.75rem)] leading-[1.02] tracking-[-0.02em]">
              <MultiLine text={s.principlesTitle} />
            </h3>
            <p className="mx-auto mt-5 max-w-[14rem] text-balance md:max-w-[24rem] text-[16px] leading-relaxed text-paper/75 md:text-[17px]">{s.principlesLede}</p>
          </div>
        </div>

        <ChapterNav label={s.chaptersLabel} titles={principles.map((p) => pick(p.title, lang))} />

        {/* the section name again, beside the cards: see .who-label in globals.css */}
        <div className="who-deck relative">
          <div aria-hidden="true" className="who-label container-x">
            <Kicker tone="sun">{s.kicker}</Kicker>
          </div>
          <ol className="who-cards container-x grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {principles.map((p, i) => {
              const [figure] = p.figure ? localizeFigures([p.figure], lang) : [];
              return (
                <li key={p.id} className={cn("who-card flex flex-col rounded-[4px] p-5 text-center text-ink md:p-6", SURFACES[i % SURFACES.length])}>
                  <span className="text-[13px] font-semibold tabular-nums text-ink/70">
                    ({i + 1}/{principles.length})
                  </span>
                  <h4 className="mt-1 font-display text-[clamp(2.5rem,3.6vw,3.25rem)] leading-[1.1] tracking-[-0.02em] text-forest">{pick(p.title, lang)}</h4>
                  <p className="mx-auto mt-2 max-w-[21rem] text-[16px] leading-snug">{pick(p.text, lang)}</p>
                  <div className="mt-5 min-h-0 flex-1 overflow-hidden rounded-[2px]">
                    <Img
                      {...p.photo}
                      alt=""
                      sizes="(min-width: 1024px) 400px, (min-width: 768px) 45vw, 90vw"
                      className="size-full object-cover"
                    />
                  </div>
                  {figure && (
                    <div className="mt-4 flex items-center gap-3 text-left">
                      <span className="shrink-0 font-display text-[34px] leading-none tracking-[-0.02em] text-forest">{figure.value}</span>
                      <span className="text-[14px] leading-tight">
                        <span className="block font-bold">{figure.label}</span>
                        {figure.note}
                      </span>
                      {figure.placeholder && <Placeholder label={t.placeholder.label} className="ml-auto" />}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
