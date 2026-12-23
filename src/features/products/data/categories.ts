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
export const CATEGORY_LOOK: Record<Category, { photos: readonly { src: string; focus: string }[]; cutout: string }> = {
  fruits: { photos: [{ src: "/img/products/papaya-rows.jpg", focus: "50% 50%" }], cutout: "/img/cutouts/products/salak.png" },
  tubers: {
    photos: [
      { src: "/img/categories/sweet-potato-crates.jpg", focus: "60% 100%" },
      { src: "/img/categories/purple-sweet-potato.jpg", focus: "50% 50%" },
      { src: "/img/categories/granola-potato.jpg", focus: "50% 50%" },
    ],
    cutout: "/img/cutouts/products/granola-potato.png",
  },
  vegetables: { photos: [{ src: "/img/products/kabocha.jpg", focus: "50% 47%" }], cutout: "/img/cutouts/products/kabocha.png" },
};
