import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import type { Inquiry } from "./schema";

/** Dictionary strings the message needs (dictionary `inquiry`). */
export type InquiryMessageText = Pick<Dictionary["inquiry"], "messageIntro" | "fields" | "unitsShort" | "shipping">;

/**
 * The inquiry as a WhatsApp message (spec §7): a greeting, a blank line, then
 * the products with their quantity, and one "Label: value" line per field.
 * Empty optional fields are left out.
 */
export function inquiryMessage(inquiry: Inquiry, lang: Locale, t: InquiryMessageText, productName: (slug: string) => string) {
  const f = t.fields;
  const number = new Intl.NumberFormat(lang);
  const products = inquiry.products.map((p) => `- ${productName(p.slug)}: ${number.format(p.quantity)} ${t.unitsShort[p.unit]}`);
  const lines: [label: string, value: string | undefined][] = [
    [f.name, inquiry.name],
    [f.company, inquiry.company],
    [f.email, inquiry.email],
    [f.phone, inquiry.phone],
    [f.country, inquiry.country],
    [f.shipping, t.shipping[inquiry.shipping]],
    [f.message, inquiry.message],
  ];
  return [t.messageIntro, "", `${f.products}:`, ...products, "", ...lines.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`)].join("\n");
}
