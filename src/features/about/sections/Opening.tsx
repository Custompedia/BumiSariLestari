import { getPageContent } from "@/shared/cms";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { OpeningMotion } from "./Opening.motion";

/** Where each line of the title stands: spread over the screen instead of one block (ref. Delta Cafés History). */
const PLACE = ["", "md:text-right", "md:pl-[5vw]", "md:pr-[7vw] md:text-right"];

/** The first screen: one sentence spread over a wall of our own harvest. */
export async function Opening({ t }: { t: Dictionary }) {
  const s = t.about.opening;
  const { photo } = await getPageContent();
  return (
    <OpeningMotion className="relative overflow-clip bg-forest-deep text-paper">
      <div className="opening-media absolute inset-0">
        <Img {...photo("about.opening")} alt={s.imageAlt} loading="eager" fetchPriority="high" sizes="max(100vw, 150vh)" className="size-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(15_39_28/0.78)_0%,rgb(15_39_28/0.5)_40%,rgb(15_39_28/0.72)_72%,#0f271c_100%)]" />
      </div>
      <div className="container-x relative flex min-h-svh flex-col justify-center pb-28 pt-32 [--size:13.2vw] md:pb-20 md:[--size:min(10.6vw,17.5svh,13rem)]">
        <Kicker data-intro tone="paper" className="opening-fade">
          {s.kicker}
        </Kicker>
        <div className="relative mt-6">
          <h1 data-intro className="opening-title font-display text-[length:var(--size)] leading-[0.95] tracking-[-0.04em]">
            {s.lines.map((line, i) => (
              <span key={i} className={cn("opening-line block", PLACE[i])}>
                <span className="opening-mask block overflow-hidden pb-[0.14em] -mb-[0.14em]">
                  <span className="opening-words inline-block">{line}</span>
                </span>{" "}
              </span>
            ))}
          </h1>
          {/* beside the third line, where the title leaves room */}
          <p data-intro className="opening-fade mt-8 max-w-[21rem] text-[16px] leading-relaxed text-paper/90 xl:absolute xl:right-0 xl:top-[calc(var(--size)*2.02)] xl:mt-0 xl:w-[23vw] xl:text-[clamp(13px,min(1.15vw,1.9svh),18px)] xl:leading-[1.5]">
            {s.lede}
          </p>
        </div>
      </div>
    </OpeningMotion>
  );
}
