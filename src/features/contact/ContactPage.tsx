import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { getPageContent } from "@/shared/cms";
import { contactOf } from "@/shared/contact/contact";
import { waLink } from "@/shared/lib/whatsapp";
import { ArrowUpRight } from "@/shared/ui/icons";
import { Img, thumbSrc } from "@/shared/ui/Img";
import type { ImageSource } from "@/shared/ui/image-source";
import { MultiLine } from "@/shared/ui/MultiLine";
import { Placeholder } from "@/shared/ui/Placeholder";
import { productOptions } from "@/features/inquiry";
import { getAllProducts, getFlagshipProducts } from "@/features/products/lib/queries";
import { PageShell } from "@/features/shell";
import { ContactDesk } from "./components/ContactDesk";
import { DeskMotion, PlaceMotion } from "./ContactPage.motion";

const cutoutsOf = (products: readonly { slug: string; cutout?: ImageSource }[]) => products.flatMap(({ slug, cutout }) => (cutout ? [{ slug, src: thumbSrc(cutout) }] : []));

/**
 * Contact (idea: ThreeUI, Isometric Motion Grid): the quote form in hairlines
 * beside a drawn dispatch deck that follows it, with every other way to reach
 * us below. Then the packing house and the map.
 */
export async function ContactPage({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.contactPage;
  const [content, options, all, flagship] = await Promise.all([getPageContent(), productOptions(lang, t), getAllProducts(), getFlagshipProducts()]);
  const contact = contactOf(content);
  const place = encodeURIComponent(contact.maps);
  const contacts = [
    { label: "WhatsApp", value: contact.whatsappDisplay, href: waLink(contact.whatsapp, t.actions.whatsappMessage) },
    { label: s.email, value: contact.email, href: `mailto:${contact.email}` },
    { label: "Instagram", value: `@${contact.instagram}`, href: `https://instagram.com/${contact.instagram}` },
    { label: s.address, value: contact.address[lang] },
  ];
  return (
    <PageShell lang={lang} t={t}>
      <DeskMotion id="contact-form" className="overflow-x-clip bg-forest-deep text-paper">
        <div data-actionbar-avoid data-quote-avoid className="container-x flex min-h-svh flex-col pt-[6.75rem] lg:pt-20">
          <ContactDesk lang={lang} t={{ inquiry: t.inquiry, cart: t.cart, contactPage: s }} products={options} cutouts={cutoutsOf(all)} flagship={cutoutsOf(flagship).slice(0, 3)}>
            <h1 data-intro className="desk-title font-display text-balance text-[clamp(2.5rem,min(4.1vw,8svh),5rem)] leading-[0.98] tracking-[-0.03em]">
              <MultiLine text={s.title} />
            </h1>
            <span aria-hidden="true" data-intro className="desk-rule mt-6 block h-px origin-left bg-paper/40 max-lg:hidden" />
          </ContactDesk>
          <dl className="grid gap-x-8 gap-y-6 border-t border-paper/40 py-7 sm:grid-cols-2 lg:py-5 xl:grid-cols-[repeat(5,auto)] xl:items-start xl:justify-between xl:pr-24">
            {contacts.map((c) => (
              <div key={c.label} data-intro className="desk-contact flex min-w-0 flex-col-reverse">
                <dt className="mt-1 text-[14px] text-paper/75">{c.label}</dt>
                <dd className="whitespace-pre-line font-display text-[1.2rem] leading-tight [overflow-wrap:anywhere] xl:text-[clamp(1rem,2.6vw-1.05rem,1.6rem)]">
                  {c.href ? (
                    <a href={c.href} {...(c.href.startsWith("https") && { target: "_blank", rel: "noopener noreferrer" })} className="transition-colors duration-200 hover:text-sun">
                      {c.value}
                    </a>
                  ) : (
                    c.value
                  )}
                </dd>
              </div>
            ))}
            {contact.placeholder && <Placeholder label={t.placeholder.label} tone="light" className="sm:col-span-full xl:col-span-1 xl:mt-1" />}
          </dl>
        </div>
      </DeskMotion>

      <PlaceMotion className="overflow-clip bg-paper py-20 md:py-32">
        <div className="container-x">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 className="place-title max-w-[12em] font-display text-balance text-[clamp(2.5rem,6vw,7rem)] leading-[0.98] tracking-[-0.03em] text-forest"><MultiLine text={s.whereTitle} /></h2>
            <a href={`https://www.google.com/maps/search/?api=1&query=${place}`} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit shrink-0 items-center gap-2 border-b-[1.5px] border-forest pb-1.5 text-[15px] font-bold text-forest md:mb-3">
              {s.openMap}
              <ArrowUpRight className="size-4" />
            </a>
          </div>
          <div className="mt-10 grid gap-4 md:mt-16 md:gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="place-frame h-[52svh] min-h-[19rem] overflow-hidden rounded-[20px] bg-paper-2 md:rounded-[28px] lg:h-[74svh]">
              <Img {...content.photo("contact.place")} alt={s.photoAlt} sizes="(min-width: 1024px) max(60vw, 150vh), max(100vw, 100vh)" className="place-photo -mt-[8%] h-[118%] w-full max-w-none object-cover" />
            </div>
            <iframe title={s.mapTitle} src={`https://www.google.com/maps?q=${place}&hl=${lang}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-[52svh] min-h-[19rem] w-full rounded-[20px] border-0 bg-paper-2 grayscale-[0.7] md:rounded-[28px] lg:h-[74svh]" />
          </div>
        </div>
      </PlaceMotion>
    </PageShell>
  );
}
