import type { ReactNode } from "react";
import { getPageContent } from "@/shared/cms";
import { contactOf } from "@/shared/contact/contact";
import { ContactProvider } from "@/shared/contact/ContactProvider";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { Footer } from "@/shared/layout/footer/Footer";
import { Header, type HeaderCopy } from "@/shared/layout/Header";
import { InquiryTab } from "@/shared/layout/InquiryTab";
import { MobileActionBar } from "@/shared/layout/MobileActionBar";
import { WhatsAppFloat } from "@/shared/layout/WhatsAppFloat";
import { CartCount } from "@/features/cart";
import { InquiryDialog } from "@/features/inquiry";

type Props = {
  lang: Locale;
  t: Dictionary;
  /** Transparent header over a dark hero until the page scrolls. */
  overlayHeader?: boolean;
  /** Products a quote request starts with while the cart is empty (product detail page). */
  inquiryProducts?: readonly string[];
  /** Same page in the other language, when it is not simply the same address with the other locale (articles). */
  switchHref?: string;
  children: ReactNode;
};

/**
 * Every page: header, main content, footer, the Request a Quote tab with
 * its modal form (spec §5), WhatsApp button and the phone action bar. Lives in
 * features/ because it renders the inquiry feature; shared/ never imports features.
 */
export async function PageShell({ lang, t, overlayHeader = false, inquiryProducts, switchHref, children }: Props) {
  // Client components get only their own slice of the dictionary, so the rest is not serialized to the browser.
  const { quote, catalogue, catalogueMessage } = t.actions;
  const header: HeaderCopy = { nav: t.nav, actions: { quote, catalogue, catalogueMessage }, skip: t.skip };
  const { whatsapp, catalogue: catalogueFile } = contactOf(await getPageContent());
  return (
    <ContactProvider value={{ whatsapp, catalogue: catalogueFile }}>
      <Header lang={lang} t={header} overlay={overlayHeader} switchHref={switchHref} />
      <main id="main" className="overflow-x-clip">
        {children}
      </main>
      <Footer lang={lang} t={t} />
      <InquiryTab label={t.actions.quote} badge={<CartCount label={t.cart.count} className="absolute -left-2.5 -top-2.5" />} />
      <WhatsAppFloat label={t.actions.whatsappLabel} message={t.actions.whatsappMessage} />
      <MobileActionBar t={t.actions} badge={<CartCount label={t.cart.count} className="absolute -right-1 -top-2.5" />} />
      <InquiryDialog lang={lang} t={t} initialProducts={inquiryProducts} />
    </ContactProvider>
  );
}
