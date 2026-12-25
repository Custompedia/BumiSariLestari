import { getPageContent } from "@/shared/cms";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { Img } from "@/shared/ui/Img";
import { srcOf } from "@/shared/ui/image-source";
import { Kicker } from "@/shared/ui/Kicker";
import { LandMotion } from "./Land.motion";
import { HERO_VIDEO } from "./media";

/**
 * 01 The Land: farm film or photo and one sentence (ref. Delta Cafés). No
 * buttons: Request a Quote is in the tab on the right edge and the catalogue in
 * the header, both already on this screen.
 */
export async function Land({ t }: { t: Dictionary }) {
  const s = t.home.land;
  const photo = (await getPageContent()).photo("home.hero");
  return (
    <LandMotion id="the-land" className="relative bg-forest-deep text-paper">
      <div className="relative flex min-h-svh flex-col justify-end overflow-hidden">
        <div className="land-media absolute inset-0">
          {HERO_VIDEO.length ? (
            <video autoPlay muted loop playsInline poster={srcOf(photo.src)} className="size-full object-cover">
              {HERO_VIDEO.map((v) => (
                <source key={v.src} src={v.src} type={v.type} />
              ))}
            </video>
          ) : (
            <Img {...photo} alt={s.imageAlt} loading="eager" fetchPriority="high" className="size-full object-cover" />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(15_39_28/0.6)_0%,rgb(15_39_28/0.2)_35%,rgb(15_39_28/0.92)_100%)]" />
          {/* Left wash so the kicker and title stay legible over busy foliage. */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(15_39_28/0.6)_0%,rgb(15_39_28/0.25)_45%,transparent_70%)]" />
        </div>

        <div className="container-x relative pb-28 pt-40 md:pb-20">
          <Kicker tone="paper" className="land-fade" data-intro>
            {s.kicker}
          </Kicker>
          <h1 data-intro className="land-title mt-6 max-w-[16ch] font-display text-[clamp(3rem,7vw,6.5rem)] leading-[0.98] tracking-[-0.02em]">
            {s.title}
          </h1>
          <p data-intro className="land-fade mt-10 max-w-[34rem] text-[17px] leading-relaxed text-paper/85 md:text-[18px]">
            {s.lede}
          </p>
        </div>
      </div>
    </LandMotion>
  );
}
