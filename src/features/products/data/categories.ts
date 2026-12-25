import type { PageContent, Photo } from "@/shared/cms";
import type { PhotoKey } from "@/shared/config/photos";
import type { L10n } from "@/shared/lib/localized";
import type { Category } from "../types";

/** From the company profile (docs/BSL.pdf p.4 and p.12). */
export const CATEGORY_TEXT: Record<Category, L10n> = {
  fruits: {
    en: "Fresh tropical fruits from local farms, selected for quality, freshness and export standards.",
    id: "Buah tropis segar dari kebun lokal, dipilih berdasarkan kualitas, kesegaran, dan standar ekspor.",
  },
  vegetables: {
    en: "Fresh, export-quality vegetables sourced directly from local farmers.",
    id: "Sayuran segar berkualitas ekspor, langsung dari petani lokal.",
  },
  tubers: {
    en: "Export-quality root crops and tubers sourced directly from local farmers.",
    id: "Umbi-umbian berkualitas ekspor, langsung dari petani lokal.",
  },
};

/** The Products page starts with what the client ships most of (first priority) and ends with vegetables. */
export const PAGE_ORDER = ["fruits", "tubers", "vegetables"] as const satisfies readonly Category[];

/**
 * Pictures of a category on the Products page: photos of the products themselves
 * (one wide, or three side by side with the main one first) and a cut-out next to
 * its name. Descriptions: dictionary `productsPage.photos`, in the same order.
 */
const PHOTO_KEYS = {
  fruits: ["categories.fruits.0"],
  tubers: ["categories.tubers.0", "categories.tubers.1", "categories.tubers.2"],
  vegetables: ["categories.vegetables.0"],
} as const satisfies Record<Category, readonly PhotoKey[]>;

export const categoryText = (c: PageContent, category: Category): L10n => c.text(`categoryText.${category}`, CATEGORY_TEXT[category]);
export const categoryPhotos = (c: PageContent, category: Category): Photo[] => PHOTO_KEYS[category].map((key) => c.photo(key));
export const categoryCutout = (c: PageContent, category: Category): Photo => c.photo(`categories.${category}.cutout`);
