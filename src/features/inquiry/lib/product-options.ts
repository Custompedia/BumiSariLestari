import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { pick } from "@/shared/lib/localized";
import { thumbSrc } from "@/shared/ui/Img";
// not from the feature's index: its pages render the page shell, which renders this form
import { getAllProducts } from "@/features/products/lib/queries";

/** `group` is the category heading the product is listed under; `thumb` is missing when there is no photo yet. */
export type ProductOption = { slug: string; name: string; group: string; thumb?: string };

/** Every product as a choice in the quote form. */
export const productOptions = async (lang: Locale, t: Pick<Dictionary, "categories">): Promise<ProductOption[]> =>
  (await getAllProducts()).map((p) => {
    const photo = p.cutout ?? p.image;
    return { slug: p.slug, name: pick(p.name, lang), group: t.categories[p.category], thumb: photo && thumbSrc(photo) };
  });
