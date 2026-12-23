import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { fill } from "@/shared/lib/fill";
import { cn } from "@/shared/lib/cn";
import { MultiLine } from "@/shared/ui/MultiLine";
import { monthArc } from "../lib/calendar";
import { monthName, seasonText } from "../lib/queries";
import { CalendarMotion } from "../ProductDetailPage.motion";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/** The year as a ring: harvest months light up one after another. Only for products whose months are known. */
export function HarvestCalendar({ months, lang, t }: { months: readonly number[]; lang: Locale; t: Pick<Dictionary, "productDetail" | "products"> }) {
  const s = t.productDetail;
  const all = months.length === 12;
  const sentence = all ? s.seasonAlways : fill(s.seasonMonths, { months: new Intl.ListFormat(lang).format([...months].sort((a, b) => a - b).map((m) => monthName(m, lang, "long"))) });
  return (
    <CalendarMotion className="overflow-clip bg-forest py-20 text-paper md:py-32">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="calendar-title font-display text-balance text-[clamp(2.75rem,7vw,7.5rem)] leading-[0.95] tracking-[-0.03em]">{s.seasonTitle}</h2>
          <p className="mt-6 max-w-[26rem] text-[17px] leading-relaxed text-paper/85 md:text-[19px]">{sentence}</p>
        </div>
        <div aria-hidden="true" className="relative mx-auto w-full max-w-[min(38rem,78svh)]">
          <svg viewBox="-112 -112 224 224" className="calendar-ring w-full">
            {MONTHS.map((m) => {
              const on = months.includes(m);
              const [x, y] = monthArc(m, 78, 0).middle;
              return (
                <g key={m}>
                  <path d={monthArc(m, 98, 2.4).d} fill="none" strokeWidth={13} className="stroke-paper/12" />
                  {on && <path d={monthArc(m, 98, 2.4).d} fill="none" strokeWidth={13} pathLength={1} strokeDasharray="1 2" className="calendar-month stroke-sun" />}
                  <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className={cn("text-[7.5px] font-bold", on ? "fill-paper" : "fill-paper/45")}>
                    {monthName(m, lang)}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="absolute inset-0 m-auto flex h-fit w-1/2 justify-center text-center font-display text-[clamp(1.75rem,4.4vw,4rem)] leading-none text-sun">
            <span><MultiLine text={seasonText(months, lang, t.products.yearRound).replace(" ", "\n")} /></span>
          </p>
        </div>
      </div>
    </CalendarMotion>
  );
}
