import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { getPageContent } from "@/shared/cms";
import { contactOf } from "@/shared/contact/contact";
import { INQUIRY_ID } from "@/shared/layout/nav";
import { waLink } from "@/shared/lib/whatsapp";
import { Mail, WhatsApp } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { Kicker } from "@/shared/ui/Kicker";
import { Placeholder } from "@/shared/ui/Placeholder";
import { productOptions } from "../lib/product-options";
import { InquiryForm } from "./InquiryForm";
import { InquiryModal } from "./InquiryModal";

type Props = {
  lang: Locale;
  t: Dictionary;
  /** Products that go into an empty cart when the form opens (product detail page). */
  initialProducts?: readonly string[];
};

/**
 * Request a Quote in a modal, on every page (spec §5, §7): a photo with the
 * title and the direct contacts beside the form. On wide screens only the form
 * scrolls; below that title and form scroll together, without the photo.
 * scroll-pb keeps a focused field above the send bar.
 */
export async function InquiryDialog({ lang, t, initialProducts }: Props) {
  const s = t.inquiry;
  const [products, content] = await Promise.all([productOptions(lang, t), getPageContent()]);
  const contact = contactOf(content);
  const titleId = `${INQUIRY_ID}-title`;
  const row = "inline-flex items-center gap-3 transition-opacity hover:opacity-70";
  return (
    <InquiryModal titleId={titleId} closeLabel={s.close} startWith={initialProducts}>
      <div className="h-full scroll-pb-44 overflow-y-auto overscroll-contain lg:grid lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)] lg:overflow-hidden">
        <div className="relative px-5 pb-2 pt-7 md:px-10 md:pt-10 lg:flex lg:flex-col lg:justify-between lg:overflow-y-auto lg:p-10 lg:text-paper xl:p-12">
          <Img {...content.photo("inquiry.photo")} alt="" sizes="(min-width: 1024px) 40vw, 1px" className="absolute inset-0 hidden size-full object-cover lg:block" />
          <div className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgb(15_39_28/0.86)_0%,rgb(15_39_28/0.62)_45%,rgb(15_39_28/0.88)_100%)] lg:block" />
          <div className="relative max-lg:pr-14">
            <Kicker className="lg:text-paper">{s.kicker}</Kicker>
            <h2 id={titleId} tabIndex={-1} className="mt-4 font-display text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.02] tracking-[-0.02em] text-forest outline-none lg:mt-6 lg:text-paper">
              {s.title}
            </h2>
            <p className="mt-4 max-w-[34rem] text-[16px] leading-relaxed lg:mt-6 lg:text-[17px]">{s.lede}</p>
          </div>
          <div className="relative mt-12 hidden lg:block">
            <p className="text-[13px] font-bold uppercase tracking-[0.18em]">{s.orContact}</p>
            <ul className="mt-4 grid gap-3 text-[15px] font-semibold">
              <li>
                <a href={waLink(contact.whatsapp, t.actions.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={row}>
                  <WhatsApp className="size-[18px]" />
                  {contact.whatsappDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`} className={row}>
                  <Mail className="size-[18px]" />
                  {contact.email}
                </a>
              </li>
            </ul>
            {contact.placeholder && <Placeholder label={t.placeholder.label} tone="light" className="mt-4" />}
          </div>
        </div>
        <div className="scroll-pb-44 px-5 md:px-10 lg:overflow-y-auto lg:overscroll-contain">
          <InquiryForm lang={lang} t={s} cart={t.cart} products={products} />
        </div>
      </div>
    </InquiryModal>
  );
}
