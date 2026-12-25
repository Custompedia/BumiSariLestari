import type { CSSProperties } from "react";
import { getPageContent } from "@/shared/cms";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { MultiLine } from "@/shared/ui/MultiLine";
import { openingScreens } from "./scene";

/** The section name on a photo, with a soft shade so the small text stays readable on bright parts. */
function Label({ className, children }: { className: string; children: string }) {
  return (
    <div className={cn("relative", className)}>
      <span className="absolute -inset-x-16 -inset-y-7 rounded-full bg-forest-deep/70 blur-2xl" />
      <Kicker tone="bright" className="relative">
        {children}
      </Kicker>
    </div>
  );
}

/**
 * "Checked twice": the title holds still in the middle of the screen while the
 * photo behind it changes from the first check to the second. Without motion
 * the two photos follow each other and the title sits on the first.
 */
export async function Opening({ s }: { s: Dictionary["home"]["quality"] }) {
  const { photo } = await getPageContent();
  const shots = [
    { id: "field", photo: photo("home.quality.field"), ...s.checks.field },
    { id: "table", photo: photo("home.quality.table"), ...s.checks.table },
  ];
  return (
    <div className="quality-opening relative bg-forest-deep" style={{ "--screens": openingScreens } as CSSProperties}>
      <div className="quality-stage relative">
        {shots.map((shot) => (
          <figure key={shot.id} className="quality-shot relative m-0 h-svh min-h-[30rem] overflow-hidden bg-forest-deep">
            <div className="quality-photo absolute inset-0">
              <Img {...shot.photo} alt={shot.alt} sizes="max(100vw, 178vh)" className="quality-img size-full object-cover" />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(15_39_28/0.45)_0%,rgb(15_39_28/0.38)_55%,rgb(15_39_28/0.72)_100%)]" />
            <figcaption className="container-x absolute inset-x-0 bottom-24 flex items-baseline gap-3 text-[15px] md:bottom-10 md:text-[17px]">
              <span className="font-semibold">{shot.label}</span>
              <span className="text-paper/85">{shot.place}</span>
            </figcaption>
          </figure>
        ))}
        <div className="pointer-events-none absolute inset-x-0 top-0 grid h-svh min-h-[30rem] place-content-center px-5 text-center">
          <Label className="quality-label mx-auto">{s.kicker}</Label>
          <h2 className="quality-title mt-5 font-display text-[clamp(3.75rem,min(19vw,34svh),21rem)] leading-[0.86] tracking-[-0.035em]">
            <MultiLine text={s.title} />
          </h2>
        </div>
        <div aria-hidden="true" className="quality-corner container-x pointer-events-none absolute inset-x-0 top-28 md:top-32">
          <Label className="quality-label-corner w-fit">{s.kicker}</Label>
        </div>
      </div>
    </div>
  );
}
