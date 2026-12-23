import type { Figure } from "@/shared/lib/figures";

/**
 * Numbers buyers can check (ref. Farm Minerals). Sorting stages: docs/BSL.pdf
 * p.2. Storage and shelf life: docs/product details BSL.txt, where most
 * products share them; the exceptions are in features/products/data.
 * Capacity lives in SCALE_FIGURES (about) and is shown in Who We Are.
 */
export const QUALITY_FIGURES: readonly Figure[] = [
  {
    id: "stages",
    value: "2×",
    label: { en: "Hand-sorting stages", id: "Tahap sortir manual" },
    note: { en: "In the field and at packing", id: "Di lahan dan saat pengemasan" },
  },
  {
    id: "storage",
    value: "8–10°C",
    label: { en: "Cold storage", id: "Penyimpanan dingin" },
    note: { en: "For most of our products", id: "Untuk sebagian besar produk kami" },
  },
  {
    id: "shelf-life",
    value: { en: "7 days", id: "7 hari" },
    label: { en: "Shelf life", id: "Masa simpan" },
    note: { en: "In cold storage, for most products", id: "Dalam pendingin, untuk sebagian besar produk" },
  },
];
