import type { PageContent } from "@/shared/cms/page-content";
import { CATALOGUE_PDF, CONTACT, MAPS_QUERY } from "@/shared/config/site";
import type { L10n } from "@/shared/lib/localized";
import { formatWhatsApp, waLink } from "@/shared/lib/whatsapp";

/** What the buttons in client components need. */
export type ContactLinks = {
  whatsapp: string;
  /** Address of the catalogue PDF, once there is one. */
  catalogue?: string;
};

export type Contact = ContactLinks & {
  whatsappDisplay: string;
  email: string;
  instagram: string;
  address: L10n;
  /** What Google Maps searches for. */
  maps: string;
  placeholder: boolean;
};

export function contactOf(c: PageContent): Contact {
  const whatsapp = c.line("contact.whatsapp", CONTACT.whatsapp);
  return {
    whatsapp,
    whatsappDisplay: formatWhatsApp(whatsapp),
    email: c.line("contact.email", CONTACT.email),
    instagram: c.line("contact.instagram", CONTACT.instagram),
    address: c.text("contact.address", CONTACT.address),
    maps: c.line("contact.maps", MAPS_QUERY),
    placeholder: c.flag("contact.unconfirmed", CONTACT.placeholder),
    catalogue: c.file("catalogue") ?? CATALOGUE_PDF ?? undefined,
  };
}

/** The catalogue PDF, or a WhatsApp chat that asks for it while there is none. */
export const catalogueHref = ({ catalogue, whatsapp }: ContactLinks, requestMessage: string) => catalogue ?? waLink(whatsapp, requestMessage);
