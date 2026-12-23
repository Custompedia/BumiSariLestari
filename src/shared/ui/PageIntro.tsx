import type { ReactNode } from "react";
import { Kicker } from "./Kicker";
import { MultiLine } from "./MultiLine";
import { PageIntroMotion } from "./PageIntro.motion";

type Props = { kicker: string; title: string; lede?: string; children?: ReactNode };

/** Opening block of an inner page: kicker, large serif <h1>, lede. Clears the fixed header. */
export function PageIntro({ kicker, title, lede, children }: Props) {
  return (
    <PageIntroMotion className="bg-paper pb-14 pt-36 md:pb-20 md:pt-44">
      <div className="container-x">
        <Kicker data-intro className="intro-fade">
          {kicker}
        </Kicker>
        <h1 data-intro className="intro-title mt-6 font-display text-balance text-[clamp(2.75rem,8.4vw,9.5rem)] leading-[0.96] tracking-[-0.03em] text-forest">
          <MultiLine text={title} />
        </h1>
        {lede && (
          <p data-intro className="intro-fade mt-8 max-w-[34rem] text-[17px] leading-relaxed text-ink md:mt-10 md:text-[19px] lg:ml-[25%]">
            {lede}
          </p>
        )}
        {children}
      </div>
    </PageIntroMotion>
  );
}
