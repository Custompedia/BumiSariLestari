import type { Locale } from "@/shared/i18n/config";
import { pick } from "@/shared/lib/localized";
import type { ImageSource } from "@/shared/ui/image-source";
import { loadProducts } from "./load";
import type { Category, Product, Range } from "../types";

/** Every product on the website, in its order: from the CMS, or the list that ships with the site. */
export const getAllProducts = loadProducts;

/** For Home "The Harvest", which fills the screen with each photo: featured products that have one. */
export const getFeaturedProducts = async () => (await loadProducts()).filter((p): p is Product & { image: ImageSource } => p.featured && p.image !== undefined);
export const getProductsByCategory = async (category: Category) => (await loadProducts()).filter((p) => p.category === category);

/** Products of one category on the wheel at most: with more, the page scrolls too long before the list begins. */
const FLAGSHIP_PER_CATEGORY = 3;

/** Top of the Products page: the first of the first-priority products that can stand free of their photo, one category after another. */
export async function getFlagshipProducts() {
  const flagship = (await loadProducts()).filter((p): p is Product & { cutout: ImageSource } => p.priority === 1 && p.cutout !== undefined);
  const groups = (["fruits", "tubers", "vegetables"] as const).map((category) => flagship.filter((p) => p.category === category));
  return Array.from({ length: FLAGSHIP_PER_CATEGORY }, (_, i) => groups.map((group) => group[i])).flat().filter((p) => p !== undefined);
}

/** Every box weight these products ship in, lightest first: "9–10", "10", "15". */
export function boxWeights(products: readonly Product[], lang: Locale) {
  const ranges = products.flatMap((p) => p.packing.map((k) => k.netWeightKg));
  ranges.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  return [...new Set(ranges.map((r) => rangeText(r, lang)))];
}

export const getProduct = async (slug: string) => (await loadProducts()).find((p) => p.slug === slug);

/** Other products to look at: the same category first, and within it the ones with a photo. */
export async function getRelatedProducts({ slug, category }: Pick<Product, "slug" | "category">, count: number) {
  const rank = (p: Product) => (p.category === category ? 2 : 0) + (p.cutout ?? p.image ? 1 : 0);
  return (await loadProducts())
    .filter((p) => p.slug !== slug)
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, count);
}

export const monthName = (month: number, lang: Locale, style: "short" | "long" = "short") =>
  new Intl.DateTimeFormat(lang, { month: style, timeZone: "UTC" }).format(new Date(Date.UTC(2026, month - 1, 1)));

/**
 * Harvest months as short text: "Year-round", one range ("Nov–Feb", across
 * the new year too) or a list ("Jan, Mar") when the months are not one range.
 */
export function seasonText(months: readonly number[], lang: Locale, yearRound: string) {
  const set = new Set(months);
  if (set.size === 0) return "";
  if (set.size === 12) return yearRound;
  const sorted = [...set].sort((a, b) => a - b);
  const start = sorted.find((m) => !set.has(m === 1 ? 12 : m - 1));
  let length = 0;
  if (start !== undefined) for (let m = start; set.has(m) && length < 12; m = m === 12 ? 1 : m + 1) length++;
  if (start === undefined || length !== set.size) return sorted.map((m) => monthName(m, lang)).join(", ");
  if (length === 1) return monthName(start, lang);
  const end = ((start + length - 2) % 12) + 1;
  return `${monthName(start, lang)}–${monthName(end, lang)}`;
}

/** "10 kg carton · Year-round" for product cards. */
export const productSpec = (p: Product, lang: Locale, yearRound: string) =>
  [p.packing[0] && pick(p.packing[0].label, lang), seasonText(p.harvestMonths, lang, yearRound)].filter(Boolean).join(" · ");

/** "15", "9–10", "0.5" / "0,5". */
export function rangeText([min, max]: Range, lang: Locale) {
  const f = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  return min === max ? f.format(min) : `${f.format(min)}–${f.format(max)}`;
}
