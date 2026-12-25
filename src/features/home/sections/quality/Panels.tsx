import Link from "next/link";
import type { ReactNode } from "react";
import { getPageContent, type Photo } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { pick } from "@/shared/lib/localized";
import { ArrowRight, BadgeCheck } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { cn } from "@/shared/lib/cn";
import { Placeholder } from "@/shared/ui/Placeholder";
import { certificatesOf } from "@/features/quality";

type PanelProps = { number: string; kicker: string; /** Text on the right, photo on the left (desktop). */ flip?: boolean; title: string; text: string; photo: Photo; children?: ReactNode };

function Panel({ number, kicker, flip, title, text, photo, children }: PanelProps) {
  return (
    <li className="quality-panel relative flex min-h-svh flex-col border-t border-paper/25 bg-forest">
      <div className="container-x flex flex-1 flex-col gap-8 pb-24 pt-28 md:pb-12 md:pt-32 lg:grid lg:grid-cols-2 lg:gap-16">
        <div className={cn("flex flex-col lg:justify-between", flip && "lg:order-last")}>
          <div>
            <div aria-hidden="true" className="quality-panel-label flex items-baseline justify-between gap-6">
              <Kicker tone="sun">{kicker}</Kicker>
              <span className="font-display text-[20px] leading-none tabular-nums text-sun md:text-[24px]">{number}</span>
            </div>
            <h3 className="quality-panel-title mt-4 max-w-[9em] font-display text-[clamp(2.75rem,min(6.6vw,12svh),7.5rem)] leading-[0.95] tracking-[-0.025em] md:mt-8">{title}</h3>
          </div>
          <div className="mt-5 md:mt-8 lg:pb-14">
            <p className="max-w-[31rem] text-[17px] leading-relaxed text-paper/85 md:text-[19px]">{text}</p>
            {children}
          </div>
        </div>
        <div className="quality-panel-photo relative min-h-[13rem] flex-1 overflow-hidden rounded-[4px] md:min-h-[20rem]">
          <Img {...photo} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 size-full object-cover" />
        </div>
      </div>
      <div className="quality-dim pointer-events-none absolute inset-0 bg-forest-deep opacity-0" />
    </li>
  );
}

/**
 * Three full-screen panels, each stacking over the one before (sticky, see
 * globals.css). Text and photo trade sides from panel to panel, and the section
 * name goes with the text. Only the last one holds a link: a link in a covered panel
 * could not be scrolled into view.
 */
export async function Panels({ lang, t }: { lang: Locale; t: Dictionary }) {
  const { panels: s, kicker } = t.home.quality;
  const content = await getPageContent();
  const certificates = certificatesOf(content);
  return (
    <ol className="quality-panels relative m-0 list-none p-0">
      <Panel number="01" kicker={kicker} {...s.field} photo={content.photo("home.quality.panel.field")} />
      <Panel number="02" kicker={kicker} flip {...s.table} photo={content.photo("home.quality.panel.table")} />
      <Panel number="03" kicker={kicker} {...s.proof} photo={content.photo("home.quality.panel.proof")}>
        {certificates.length > 0 && (
          <ul className="mt-6 flex list-none flex-wrap gap-2 p-0">
            {certificates.map((c, i) => (
              <li key={i} className="inline-flex items-center gap-2 rounded-[4px] border border-paper/35 px-3 py-2 text-[14px]">
                <BadgeCheck className="size-4 text-sun" />
                {pick(c.name, lang)}
              </li>
            ))}
          </ul>
        )}
        {certificates.some((c) => c.placeholder) && <Placeholder label={t.placeholder.label} tone="light" className="mt-3" />}
        <p className="mt-6">
          <Link href={`/${lang}/about#certificates`} className="inline-flex items-center gap-2 border-b-[1.5px] border-sun pb-1.5 text-[15px] font-bold text-sun">
            {t.home.quality.link}
            <ArrowRight className="size-4" />
          </Link>
        </p>
      </Panel>
    </ol>
  );
}
