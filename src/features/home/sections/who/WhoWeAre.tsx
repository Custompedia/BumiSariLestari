import Link from "next/link";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { ArrowRight } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { FLOATS } from "./floats";
import { Headline } from "./Headline";
import { Principles } from "./Principles";
import { WhoWeAreMotion } from "./WhoWeAre.motion";

/**
 * 02 Who We Are, "from the farm to the container" (ref. Delta Cafés, About): a
 * big centred headline with photos and produce drifting around it, then four
 * principle cards that stack up while the scene sticks.
 */
export function WhoWeAre({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.home.whoWeAre;
  return (
    <WhoWeAreMotion id="who-we-are" className="bg-paper">
      <div className="who-intro relative overflow-clip pb-[72vw] pt-[74vw] md:pb-[14vw] md:pt-[12vw]">
        <div aria-hidden="true">
          {FLOATS.map((f) => (
            <div key={f.src} className={cn("who-float absolute", f.className)} data-drift={f.drift} data-sway={f.sway}>
              <div className={cn("who-float-in size-full", !f.cutout && "overflow-hidden rounded-[4px]")}>
                <Img
                  src={f.src}
                  alt=""
                  sizes={f.sizes}
                  className={f.cutout ? "who-cutout w-full" : "size-full object-cover"}
                  style={f.tilt ? { rotate: `${f.tilt}deg` } : undefined}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="container-x relative text-center">
          <Kicker className="who-fade">{s.kicker}</Kicker>
          <Headline text={s.title} className="mt-6 font-display text-[clamp(3rem,13.2vw,6rem)] leading-[0.98] tracking-[-0.035em] text-forest md:text-[clamp(5rem,10.4vw,12.5rem)]" />
          <p className="who-body mx-auto mt-8 max-w-[35rem] text-[18px] leading-relaxed text-ink md:mt-10 md:max-w-[min(35rem,42vw)] xl:text-[21px]">{s.body}</p>
          <Link href={`/${lang}/about`} className="who-fade mt-8 inline-flex items-center gap-2 border-b-[1.5px] border-forest pb-1.5 text-[15px] font-bold text-forest">
            {s.link}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
      <Principles lang={lang} t={t} />
    </WhoWeAreMotion>
  );
}
