import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { fill } from "@/shared/lib/fill";
import type { Price } from "../types";

/** Dictionary strings for prices (dictionary `products.price`). */
export type PriceText = Dictionary["products"]["price"];

const amount = (value: number, lang: Locale) =>
  new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

/**
 * Indicative price line (spec §6): "FOB from USD 1.20/kg" with only a minimum,
 * "FOB USD 1.20–1.50/kg" for a range, "Price on request" without a price.
 */
export function priceText(price: Price | undefined, lang: Locale, t: PriceText) {
  if (!price) return t.onRequest;
  const values = { incoterm: price.incoterm, currency: price.currency, min: amount(price.min, lang), unit: t.units[price.unit] };
  return price.max === undefined ? fill(t.from, values) : fill(t.range, { ...values, max: amount(price.max, lang) });
}
