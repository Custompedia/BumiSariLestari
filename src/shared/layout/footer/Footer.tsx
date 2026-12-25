import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { SITE_NAME } from "@/shared/config/site";
import { getPageContent } from "@/shared/cms";
import { catalogueHref, contactOf } from "@/shared/contact/contact";
import { cn } from "@/shared/lib/cn";
import { waLink } from "@/shared/lib/whatsapp";
import { buttonClass } from "@/shared/ui/Button";
import { ArrowUpRight, Download, Instagram, MapPin } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { Placeholder } from "@/shared/ui/Placeholder";
import { InquiryButton } from "../InquiryButton";
import { NAV_ITEMS } from "../nav";
import { Cartons, Kabocha, SweetPotatoes } from "./Drawings";
import { FooterMotion } from "./Footer.motion";

const label = "text-[13px] font-bold uppercase tracking-[0.18em] text-paper/75";
const big = "foot-big block w-fit max-w-full font-display leading-[1.15] tracking-[-0.01em] transition-colors duration-200 hover:text-sun";
const row = "inline-flex items-center gap-3 py-1 transition-opacity hover:opacity-70";

/** A row of the panel: the drawing stands on the line below it. */
function Shelf({ drawing, className, children }: { drawing: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={cn("foot-shelf relative flex flex-col justify-between gap-x-5 gap-y-8 lg:gap-x-10 md:flex-row md:items-end", className)}>
      {children}
      <div className="foot-drawing flex shrink-0 items-end justify-end gap-6 text-paper/85">{drawing}</div>
      <span aria-hidden="true" className="foot-line absolute inset-x-0 bottom-0 h-px origin-left bg-paper/45" />
    </div>
  );
}

/**
 * The end of every page. After a short dark pause the team photo fills the
 * screen with the closing line (and, on phones, Request a Quote). The photo stays while a dark
 * glass panel comes up over it: email and WhatsApp in large type, then the
 * menu, each row carrying a line drawing on its divider (ref. Floema). The
 * name closes the page (ref. Sajiwa). From 768px the sizes in and under the
 * panel follow the height of the screen (svh), so everything from "Talk to us"
 * to the name is in view together at the end of the page.
 *
 * The photo is held with sticky, so all of it works without scripts;
 * Footer.motion.tsx adds the movement.
 */
export async function Footer({ lang, t }: { lang: Locale; t: Dictionary }) {
  const f = t.footer;
  const content = await getPageContent();
  const contact = contactOf(content);
  return (
    <FooterMotion as="footer" className="relative bg-forest-deep text-paper">
      {/* pause between a full-screen photo at the end of a page and this one */}
      <div aria-hidden="true" className="h-[16svh]" />

      <div data-actionbar-avoid className="foot-scene relative overflow-clip">
        <div className="absolute inset-0">
          <div className="sticky top-0 h-svh overflow-hidden">
            <Img {...content.photo("footer.photo")} alt={f.imageAlt} sizes="max(100vw, 178vh)" className="foot-photo absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-forest-deep/10" />
          </div>
          {/* the photo grows out of the dark pause */}
          <div className="absolute inset-x-0 top-0 h-[45svh] bg-linear-to-b/srgb from-forest-deep to-transparent" />
          {/* and sinks back into the dark behind the name */}
          <div className="absolute inset-x-0 bottom-0 h-svh bg-linear-to-t/srgb from-forest-deep via-forest-deep/75 to-transparent" />
        </div>

        <div className="relative pb-5 md:pb-[min(2svh,1.25rem)]">
          <div className="relative">
            {/* Moves along with the text, so the text never crosses a bright part of the photo. In pieces of two
                colours, and all gradients here in srgb: a longer or oklab gradient this large stalls the first scroll. */}
            <div aria-hidden="true" className="absolute inset-x-0 -bottom-[18svh] top-[14%] flex flex-col">
              <div className="h-[36%] bg-linear-to-b/srgb from-transparent to-forest-deep/70 md:h-[62%]" />
              <div className="flex-1 bg-forest-deep/70 md:hidden" />
              <div className="h-[22%] bg-linear-to-t/srgb from-transparent to-forest-deep/70 md:h-[38%]" />
            </div>
            <div className="container-x flex min-h-svh flex-col justify-end pb-[14svh] pt-40">
              <h2 className="foot-title relative font-display text-[clamp(3.25rem,9.4vw,11.5rem)] leading-[0.98] tracking-[-0.03em]">{f.title}</h2>
              <div className="foot-invite relative mt-8 flex flex-col items-start gap-7">
                <p className="max-w-[30rem] text-[17px] leading-relaxed text-paper md:text-[18px]">{f.lede}</p>
                {/* phones only: their bottom bar steps aside here; wider screens have the tab on the right edge */}
                <InquiryButton className={buttonClass({ className: "md:hidden" })}>
                  {t.actions.quote}
                  <ArrowUpRight className="size-4" />
                </InquiryButton>
              </div>
            </div>
          </div>

          <div data-float-avoid className="mx-auto max-w-[1920px] px-3 md:px-10 xl:px-14">
            <div className="foot-panel rounded-[24px] border border-paper/15 bg-forest-deep/80 px-5 pb-6 pt-9 backdrop-blur-xl md:rounded-[32px] md:px-10 md:pb-[min(2.4svh,1.5rem)] md:pt-[min(4.6svh,3rem)] lg:px-12">
              <Shelf drawing={<Cartons className="h-auto w-[min(58vw,15rem)] md:h-[min(23svh,19vw,15rem)] md:w-auto" />}>
                <div className="min-w-0 md:pb-[min(3.2svh,2rem)]">
                  <p className={label}>{f.talk}</p>
                  <a href={`mailto:${contact.email}`} className={cn(big, "mt-5 text-[clamp(1.3rem,6.1vw,3.25rem)] md:mt-[min(1.8svh,1.25rem)] md:text-[min(3.9vw,6.4svh,4rem)]")}>
                    {contact.email}
                  </a>
                  <a href={waLink(contact.whatsapp, t.actions.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={cn(big, "mt-2 text-[clamp(1.3rem,6.1vw,3.25rem)] md:mt-[min(0.8svh,0.5rem)] md:text-[min(3.9vw,6.4svh,4rem)]")}>
                    <span className="sr-only">WhatsApp </span>
                    {contact.whatsappDisplay}
                  </a>
                  {contact.placeholder && <Placeholder label={t.placeholder.label} tone="light" className="mt-5 md:mt-[min(1.8svh,1.25rem)]" />}
                </div>
              </Shelf>

              <Shelf
                className="pt-9 md:pt-[min(3.2svh,2rem)]"
                drawing={
                  <>
                    <Kabocha className="h-auto w-[min(32vw,10rem)] md:h-[min(15svh,8vw,8.5rem)] md:w-auto lg:h-[min(15svh,13vw,8.5rem)]" />
                    <SweetPotatoes className="h-auto w-[min(42vw,13rem)] md:hidden xl:block xl:h-[min(13.2svh,7.5rem)] xl:w-auto" />
                  </>
                }
              >
                <div className="grid gap-x-10 gap-y-9 md:gap-x-6 sm:grid-cols-2 md:grid-cols-[auto_auto] md:pb-[min(2.8svh,1.75rem)] lg:gap-x-16">
                  <nav aria-label={f.explore}>
                    <p className={label}>{f.explore}</p>
                    <ul className="mt-4 grid grid-cols-[auto_auto] justify-start gap-x-6 whitespace-nowrap md:mt-[min(1.5svh,1rem)] md:gap-x-5 lg:gap-x-12">
                      {NAV_ITEMS.map((item) => (
                        <li key={item.key}>
                          <Link href={`/${lang}/${item.href}`} className="block w-fit py-1.5 lg:py-[min(0.6svh,0.375rem)] font-display text-[1.5rem] leading-tight transition-colors duration-200 hover:text-sun md:text-[1.375rem] lg:text-[min(3.4svh,1.75rem)]">
                            {t.nav[item.key]}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                  <div>
                    <p className={label}>{f.find}</p>
                    <ul className="mt-4 grid gap-1.5 text-[15px] md:mt-[min(1.5svh,1rem)] md:gap-[min(0.6svh,0.375rem)] md:whitespace-nowrap font-semibold">
                      <li>
                        <a href={`https://instagram.com/${contact.instagram}`} target="_blank" rel="noopener noreferrer" className={row}>
                          <Instagram className="size-[18px] text-sun" />@{contact.instagram}
                        </a>
                      </li>
                      <li className="inline-flex items-center gap-3 py-1">
                        <MapPin className="size-[18px] shrink-0 text-sun" />
                        <span className="whitespace-pre-line">{contact.address[lang]}</span>
                      </li>
                      {/* from lg the header, still on screen here, has it */}
                      <li className="lg:hidden">
                        <a href={catalogueHref(contact, t.actions.catalogueMessage)} target="_blank" rel="noopener noreferrer" className={row}>
                          <Download className="size-[18px] text-sun" />
                          {t.actions.catalogue}
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </Shelf>

              <div className="flex flex-col gap-1.5 pt-5 text-[13px] md:pt-[min(2.2svh,1.25rem)] text-paper/75 md:flex-row md:justify-between">
                <p>
                  © {new Date().getFullYear()} {SITE_NAME}. {f.rights}
                </p>
                <p>{f.tagline}</p>
              </div>
            </div>

            <p className="foot-name -mb-[0.1em] mt-7 text-center font-display text-[12.8vw] leading-none tracking-[-0.04em] whitespace-nowrap md:mt-[min(2.6svh,1.5rem)] md:text-[min(14.6vw,17.5svh,14rem)]">Bumi Sari Lestari</p>
          </div>
        </div>
      </div>
    </FooterMotion>
  );
}
