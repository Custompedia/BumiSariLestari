import { CATALOGUE_PDF, CONTACT } from "@/shared/config/site";
import { waLink } from "@/shared/lib/whatsapp";

/** Main menu, in order (spec §5). `key` is the label in dictionary `nav`, `href` the path after the locale. */
export const NAV_ITEMS = [
  { key: "about", href: "about" },
  { key: "products", href: "products" },
  { key: "news", href: "news" },
  { key: "contact", href: "contact" },
] as const;

/** Going from path `from` to path `to` opens home or another menu page in the same language: the loader plays (Loader.tsx). */
export function opensMainPage(from: string, to: string) {
  const [, lang, page, ...rest] = to.split("/");
  return to !== from && rest.length === 0 && from.split("/")[1] === lang && (!page || NAV_ITEMS.some((item) => item.href === page));
}

/** Hash that opens the quote form (/en#inquiry), and the prefix of its ids (features/inquiry). */
export const INQUIRY_ID = "inquiry";

/** Download Catalogue: the PDF once it exists, until then WhatsApp with a catalogue request. Always opens in a new tab. */
export const catalogueHref = (requestMessage: string) => CATALOGUE_PDF ?? waLink(CONTACT.whatsapp, requestMessage);
