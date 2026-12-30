import { getPageContent } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import type { L10n } from "@/shared/lib/localized";
import { cn } from "@/shared/lib/cn";
import { pick } from "@/shared/lib/localized";
import { Placeholder } from "@/shared/ui/Placeholder";
import outline from "../data/map-outline.json";
import { ORIGIN, marketsOf, type Market } from "../data/markets";
import { MAP, arc, project } from "../lib/projection";
import { MapScroller } from "./MapScroller";

const LABEL_SIDE = {
  left: "right-full top-0 mr-1.5",
  right: "left-full top-0 ml-1.5",
  below: "left-1/2 top-full mt-1 -translate-x-1/2",
};

/** Round head with a small point under it; the point stands on the place. */
function Pin({ lonLat, name, side, color, pulse }: { lonLat: Market["lonLat"]; name: string; side: keyof typeof LABEL_SIDE; color: string; pulse?: boolean }) {
  const { left, top } = project(lonLat);
  return (
    <span className="absolute" style={{ left: `${left}%`, top: `${top}%` }}>
      <span className="world-pin absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center gap-[2px]">
        <span className={cn("block size-[18px] rounded-full xl:size-[clamp(20px,1.35vw,30px)]", color, pulse && "pin-pulse")} />
        <span className={cn("block h-[5px] w-[9px] [clip-path:polygon(0_0,100%_0,50%_100%)]", color)} />
        <span className={cn("absolute whitespace-nowrap rounded-full bg-forest/90 px-1.5 text-[13px] font-bold leading-5 xl:text-[clamp(14px,0.9vw,18px)] xl:leading-6", LABEL_SIDE[side])}>{name}</span>
      </span>
    </span>
  );
}

/**
 * Map of Asia as wide as the screen (ref. Delta Cafés): plain coastlines, partly
 * filled with drawings of the harvest, Java in gold and a pin for every market.
 * Made for the green ground (bg-forest); scrolls sideways below 1024px. Animate
 * with animateWorldMap(). On the About page (#markets).
 */
export async function WorldMap({ lang, labels, placeholderLabel }: { lang: Locale; labels: Dictionary["worldMap"]; placeholderLabel: string }) {
  const name = (place: { name: L10n }) => pick(place.name, lang);
  const markets = marketsOf(await getPageContent());
  const active = markets.filter((m) => m.status === "active");
  const target = markets.filter((m) => m.status === "target");
  return (
    <>
      <MapScroller focusX={project(ORIGIN.lonLat).x / MAP.width} label={labels.scroll}>
        <figure role="img" aria-label={labels.map} className="world-map relative min-w-[1050px] lg:min-w-0" style={{ aspectRatio: `${MAP.width} / ${MAP.height}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- generated picture, see scripts/build-world-map.mjs */}
          <img src="/img/world-tropics.webp" alt="" decoding="async" loading="lazy" className="world-tropics absolute inset-0 size-full opacity-60" />
          <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} className="absolute inset-0 size-full overflow-hidden [mask-image:linear-gradient(180deg,transparent,#000_9%,#000_94%,transparent)]" aria-hidden="true" fill="none">
            <g stroke="var(--color-paper)" strokeOpacity={0.42} strokeWidth={1.6} strokeLinejoin="round">
              {outline.coasts.map((d) => (
                <path key={d} className="world-coast" d={d} pathLength={1} />
              ))}
            </g>
            <path className="world-java" d={outline.java} fill="var(--color-sun)" />
            {active.map((m) => (
              <path key={m.code} className="world-route" d={arc(ORIGIN.lonLat, m.lonLat)} pathLength={1} strokeDasharray="1" stroke="var(--color-sun)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          {target.map((m) => (
            <Pin key={m.code} lonLat={m.lonLat} name={name(m)} side={m.side} color="bg-paper" />
          ))}
          {active.map((m) => (
            <Pin key={m.code} lonLat={m.lonLat} name={name(m)} side={m.side} color="bg-sun" pulse />
          ))}
          <span className="absolute" style={{ left: `${project(ORIGIN.lonLat).left}%`, top: `${project(ORIGIN.lonLat).top}%` }}>
            <span className="world-pin absolute left-0 top-2.5 -translate-x-1/2 whitespace-nowrap rounded-full bg-red px-2.5 text-[13px] font-bold leading-6 text-paper xl:top-[0.9vw] xl:text-[clamp(14px,0.9vw,18px)] xl:leading-7">{name(ORIGIN)}</span>
          </span>
        </figure>
      </MapScroller>

      <dl className="container-x relative mt-8 flex flex-wrap gap-x-10 gap-y-4 text-[15px]">
        {active.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span aria-hidden="true" className="size-3 rounded-full bg-sun" />
            <dt>{labels.active}</dt>
            <dd className="font-bold">{active.map(name).join(", ")}</dd>
          </div>
        )}
        {target.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span aria-hidden="true" className="size-3 rounded-full bg-paper" />
            <dt>{labels.target}</dt>
            <dd className="font-bold">{target.map(name).join(", ")}</dd>
            {target.some((m) => m.placeholder) && <Placeholder label={placeholderLabel} tone="light" />}
          </div>
        )}
      </dl>
    </>
  );
}
