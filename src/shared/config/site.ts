import { formatWhatsApp } from "@/shared/lib/whatsapp";

/**
 * Public address of the site without a trailing slash, inlined at build time.
 * The domain is a placeholder until the client confirms it (spec §11 item 10).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://bumisarilestari.com").replace(/\/+$/, "");
export const SITE_NAME = "PT Bumi Sari Lestari";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281500000000";

/** Contact details. All placeholders except Instagram until the client confirms them (spec §11 item 10). */
export const CONTACT = {
  whatsapp: WHATSAPP,
  whatsappDisplay: formatWhatsApp(WHATSAPP),
  email: "export@bumisarilestari.com",
  instagram: "bumisarilestari.id",
  address: { en: "Central Java, Indonesia", id: "Jawa Tengah, Indonesia" },
  placeholder: true,
} as const;

/** What Google Maps searches for on the Contact page. The region only, until the client sends the address (spec §11 item 9b). */
export const MAPS_QUERY = "Jawa Tengah, Indonesia";

/**
 * Product catalogue PDF served from public/docs, e.g. "/docs/bsl-catalogue.pdf"
 * (spec §5). null until the client sends it (spec §11 item 9): Download
 * Catalogue then opens WhatsApp with a "please send the catalogue" message.
 */
export const CATALOGUE_PDF: string | null = null;
