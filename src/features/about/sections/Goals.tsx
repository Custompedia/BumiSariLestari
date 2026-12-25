import { getPageContent } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { Button } from "@/shared/ui/Button";
import { ArrowRight } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { GoalsMotion } from "./Goals.motion";

const PHOTOS = [
  { key: "about.goals.0", className: "left-[4%] top-[9%] w-[17vw] -rotate-3", drift: "0.16" },
  { key: "about.goals.1", className: "right-[5%] top-[4%] w-[14vw] rotate-2", drift: "0.3" },
  { key: "about.goals.2", className: "bottom-[5%] left-[9%] w-[21vw] rotate-2", drift: "0.26", wide: true },
  { key: "about.goals.3", className: "bottom-[8%] right-[7%] w-[16vw] -rotate-2", drift: "0.12" },
] as const;

/** "Tujuan Mendatang" from the company profile (docs/BSL.pdf p.6 and p.14), between photos that pass at their own pace. */
export async function Goals({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.about.goals;
  const { photo } = await getPageContent();
  return (
    <GoalsMotion className="relative overflow-clip bg-paper py-28 md:py-[42svh]">
      <div aria-hidden="true" className="absolute inset-0 mx-auto max-w-[1920px] max-md:hidden">
        {PHOTOS.map((p) => (
          <div key={p.key} data-drift={p.drift} className={`absolute max-w-[22rem] ${p.className}`}>
            <Img {...photo(p.key)} alt="" sizes="22vw" className={`w-full object-cover ${"wide" in p ? "aspect-[4/3]" : "aspect-[4/5]"}`} />
          </div>
        ))}
      </div>
      <div className="container-x relative text-center">
        <Kicker>{s.kicker}</Kicker>
        <h2 className="goals-text mx-auto mt-7 max-w-[21ch] font-display text-balance text-[clamp(2.1rem,4.5vw,5.25rem)] leading-[1.08] tracking-[-0.025em] text-forest">{s.body}</h2>
        <Button href={`/${lang}/products`} variant="outline-dark" icon={<ArrowRight className="size-[18px]" />} className="mt-10 bg-paper md:mt-14">
          {s.products}
        </Button>
        <div className="mt-16 grid grid-cols-2 items-end gap-4 md:hidden">
          <Img {...photo("about.goals.0")} alt={s.imageAlt} sizes="50vw" className="aspect-[4/5] w-full -rotate-2 object-cover" />
          <Img {...photo("about.goals.1")} alt="" sizes="50vw" className="aspect-square w-full rotate-2 object-cover" />
        </div>
      </div>
    </GoalsMotion>
  );
}
