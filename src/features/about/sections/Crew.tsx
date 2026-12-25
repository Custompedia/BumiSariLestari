import { getPageContent } from "@/shared/cms";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { Img } from "@/shared/ui/Img";
import { Placeholder } from "@/shared/ui/Placeholder";
import { MixedLines } from "../components/MixedLines";
import { foundedOf } from "../data/company";
import { CrewMotion } from "./Crew.motion";

const CAPTION = [
  "left-5 top-[15%] md:left-[8%] md:top-[17%]",
  "left-[22%] top-[27%] md:left-[24%] md:top-[31%]",
  "right-5 top-[41%] md:right-[8%] md:top-[45%]",
];

/**
 * Who we are in four lines, then the people at the packing table: seen through
 * an oval that opens until they fill the screen (ref. Delta Cafés, the family portrait).
 */
export async function Crew({ t }: { t: Dictionary }) {
  const s = t.about.crew;
  const content = await getPageContent();
  const founded = foundedOf(content);
  return (
    <CrewMotion className="relative bg-forest-deep text-paper">
      <div className="container-x pb-16 pt-24 text-center md:pb-24 md:pt-32">
        <p className="font-display text-[clamp(2.5rem,7vw,8rem)] leading-[1.02] tracking-[-0.035em] text-sun">
          <MixedLines text={s.statement} lineClass="crew-line" />
        </p>
        <p className="crew-line mt-10 flex flex-wrap items-center justify-center gap-3 text-[15px] font-semibold md:mt-14">
          {s.since} {founded.value}
          {founded.placeholder && <Placeholder label={t.placeholder.label} tone="light" />}
        </p>
      </div>
      <div className="crew-scene">
        <figure className="crew-stage relative h-svh overflow-hidden">
          <div className="crew-oval absolute inset-0 overflow-hidden">
            <div className="crew-photo absolute inset-0">
              <Img {...content.photo("about.crew")} alt={s.imageAlt} sizes="max(100vw, 178vh)" className="size-full object-cover" />
            </div>
          </div>
          <div aria-hidden="true" className="crew-scrim absolute inset-0 bg-[linear-gradient(180deg,rgb(15_39_28/0.86)_0%,rgb(15_39_28/0.6)_45%,rgb(15_39_28/0.05)_80%)]" />
          <figcaption>
            {s.captions.map((line, i) => (
              <span key={i} className={`crew-caption absolute max-w-[14em] font-display text-[clamp(1.5rem,2.9vw,3.25rem)] leading-[1.08] tracking-[-0.015em] ${CAPTION[i]}`}>
                {line}{" "}
              </span>
            ))}
          </figcaption>
        </figure>
      </div>
    </CrewMotion>
  );
}
