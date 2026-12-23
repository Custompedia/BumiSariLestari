import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { pick } from "@/shared/lib/localized";
import { Img } from "@/shared/ui/Img";
import { Placeholder } from "@/shared/ui/Placeholder";
import { EXPORT_STEPS, EXPORT_STEPS_PLACEHOLDER, STAGES, type Stage } from "@/features/export-process";
import { ChapterHead } from "../components/ChapterHead";
import { Clip } from "../components/Clip";
import { STEP_PHOTOS } from "../data/step-photos";
import { STAGE_MEDIA } from "../data/stage-media";
import { WorkMotion } from "./Work.motion";

const TILT = ["-rotate-2", "rotate-3", "-rotate-3", "rotate-2"];
const SHEET_TILT = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-2", "rotate-1"];

function StagePhoto({ stage, label, sizes }: { stage: Stage; label: string; sizes: string }) {
  const m = STAGE_MEDIA[stage.id];
  const fill = "size-full object-cover";
  if (m.clip) return <Clip src={m.clip} poster={m.image} label={label} className={fill} />;
  return <Img src={m.image} alt={label} sizes={sizes} className={fill} style={{ objectPosition: m.focus }} />;
}

/**
 * Chapter II. Wide screens: the stages run along a ruler past a fixed line
 * while their photos pile up on the right (ref. Delta Cafés, "1950, 1951…").
 * Then the way of an order, six sheets of paper that pass sideways. Layout of
 * both scenes: globals.css, ".stage-" and ".sheets-". Home links to the stages.
 */
export function Work({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.about.work;
  return (
    <WorkMotion id="how-we-work" className="relative overflow-clip bg-forest text-paper">
      <div className="chapter-inner pt-24 md:pt-36">
        <ChapterHead from={s.from} to={s.to} label={`${t.about.chapter} II`} title={s.title} tone="dark" />

        <div className="stage-scene container-x relative mt-16 md:mt-24">
          <span aria-hidden="true" className="stage-ruler hidden" />
          <span aria-hidden="true" className="stage-line hidden" />
          <ol className="stage-list grid list-none gap-20 md:gap-28">
            {STAGES.map((stage, i) => (
              <li key={stage.id} id={stage.id} className="stage">
                <div className="stage-words lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
                  <div className={`stage-own mx-auto mb-9 aspect-[4/5] w-[min(82%,24rem)] overflow-hidden bg-forest-deep shadow-[0_24px_60px_rgb(8_22_15/0.4)] lg:order-2 ${TILT[i]}`}>
                    <StagePhoto stage={stage} label={pick(stage.title, lang)} sizes="24rem" />
                  </div>
                  <div className="stage-text">
                    <h3 className="stage-name font-display text-[clamp(2.6rem,5.4vw,6.5rem)] leading-[0.98] tracking-[-0.03em]">
                      <span aria-hidden="true" className="mr-[0.35em] align-top text-[0.32em] leading-[1.6] tracking-normal text-sun">{i + 1}/4</span>
                      {pick(stage.title, lang)}
                    </h3>
                    <div className="stage-body mt-5 max-w-[26rem]">
                      <p className="text-[17px] leading-relaxed text-paper/90 md:text-[18px]">{pick(stage.text, lang)}</p>
                      {stage.placeholder && <Placeholder label={t.placeholder.label} tone="light" className="mt-4" />}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div aria-hidden="true" className="stage-pile hidden">
            {STAGES.map((stage, i) => (
              <div key={stage.id} className="stage-shot absolute inset-0 bg-paper p-2.5 shadow-[0_30px_70px_rgb(8_22_15/0.45)]">
                <div className="size-full overflow-hidden" data-tilt={[-3, 4, -5, 2.5][i]}>
                  <StagePhoto stage={stage} label="" sizes="32vw" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sheets-scene pb-24 pt-28 md:pb-36 md:pt-40">
          <div className="sheets-stage">
            <div className="sheets-track container-x">
              <div className="sheets-title">
                <h3 className="max-w-[12ch] font-display text-[clamp(2.4rem,4.8vw,5.75rem)] leading-[1] tracking-[-0.03em] text-sun">{s.stepsTitle}</h3>
                {EXPORT_STEPS_PLACEHOLDER && <Placeholder label={t.placeholder.label} tone="light" className="mt-7" />}
              </div>
              <ol className="sheets-list mt-12 grid list-none gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {EXPORT_STEPS.map((step, i) => (
                  <li key={step.id} className={`sheet flex flex-col bg-paper p-3 pb-6 text-forest shadow-[0_24px_60px_rgb(8_22_15/0.3)] md:p-4 md:pb-7 ${SHEET_TILT[i]}`}>
                    <Img src={STEP_PHOTOS[i].src} alt="" sizes="(min-width: 1024px) 26vw, (min-width: 640px) 50vw, 100vw" className="sheet-photo aspect-[4/3] w-full object-cover" style={{ objectPosition: STEP_PHOTOS[i].focus }} />
                    <div className="mt-5 flex items-start gap-4 px-2 md:px-3">
                      <span aria-hidden="true" className="font-display text-[clamp(3.25rem,4.2vw,5rem)] leading-[0.8] tracking-[-0.05em] text-leaf">{i + 1}</span>
                      <div>
                        <h4 className="font-display text-[clamp(1.5rem,1.75vw,2.1rem)] leading-[1.05] tracking-[-0.015em]">{pick(step.title, lang)}</h4>
                        <p className="mt-2.5 text-[15px] leading-normal text-ink">{pick(step.text, lang)}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="chapter-shade pointer-events-none absolute inset-0 bg-forest-deep opacity-0" />
    </WorkMotion>
  );
}
