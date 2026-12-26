import { formatWhatsApp } from "@/shared/lib/whatsapp";

/** The Worker in wrangler.jsonc on the Custompedia account. */
const STAGING_URL = "https://bsl-web.hello-aaf.workers.dev";

/**
 * Public address of the site without a trailing slash, inlined at build time.
 * Staging until the client confirms the domain (spec §11 item 10); then set
 * NEXT_PUBLIC_SITE_URL as a build variable in Cloudflare.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || STAGING_URL).replace(/\/+$/, "");
/** Staging holds placeholder content, so search engines are asked to leave it out. */
export const INDEXABLE = !new URL(SITE_URL).hostname.endsWith(".workers.dev");
export const SITE_NAME = "PT Bumi Sari Lestari";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6282326246443";

/** Contact details, confirmed by the client on 2026-12-26. The street address is still to come (spec §11 item 9b). */
export const CONTACT = {
  whatsapp: WHATSAPP,
  whatsappDisplay: formatWhatsApp(WHATSAPP),
  email: "bsl.jateng@gmail.com",
  instagram: "bumisarilestari.id",
  address: { en: "Central Java, Indonesia", id: "Jawa Tengah, Indonesia" },
  placeholder: false,
} as const;

/** What Google Maps searches for on the Contact page. The region only, until the client sends the address (spec §11 item 9b). */
export const MAPS_QUERY = "Jawa Tengah, Indonesia";

/**
 * Product catalogue PDF served from public/docs, e.g. "/docs/bsl-catalogue.pdf"
 * (spec §5). null until the client sends it (spec §11 item 9): Download
 * Catalogue then opens WhatsApp with a "please send the catalogue" message.
 */
export const CATALOGUE_PDF: string | null = null;
