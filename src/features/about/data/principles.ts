import type { Figure } from "@/shared/lib/figures";
import type { L10n } from "@/shared/lib/localized";
import { SCALE_FIGURES } from "./figures";

export type Principle = {
  id: "farmers" | "care" | "standards" | "reach";
  title: L10n;
  text: L10n;
  image: string;
  /** Keeps the subject in view when the photo is cropped (CSS object-position). */
  focus?: string;
  /** The scale figure that backs the principle. */
  figure?: Figure;
};

const figure = (id: string) => SCALE_FIGURES.find((f) => f.id === id);

/**
 * What the company stands by, from the farm to the buyer. The text restates the
 * company profile (docs/BSL.pdf p.2, p.5 and p.6). How an order is processed
 * is a different story: see STAGES in features/export-process.
 */
export const PRINCIPLES: readonly Principle[] = [
  {
    id: "farmers",
    title: { en: "Farmers", id: "Petani" },
    text: {
      en: "Our produce comes from horticulture farmers, mainly here in Central Java.",
      id: "Produk kami berasal dari petani hortikultura, terutama di wilayah Jawa Tengah.",
    },
    image: "/img/home/farmers.jpg",
    focus: "72% 60%",
    figure: figure("farmers"),
  },
  {
    id: "care",
    title: { en: "Care", id: "Ketelitian" },
    text: {
      en: "Skilled workers sort and grade every harvest by hand, first in the field and again at packing.",
      id: "Tenaga terampil menyortir setiap hasil panen dengan tangan, di lahan lalu sekali lagi saat pengemasan.",
    },
    image: "/img/home/melon-sorting.jpg",
    focus: "55% 50%",
  },
  {
    id: "standards",
    title: { en: "Standards", id: "Standar" },
    text: {
      en: "Every order is packed to the quality standard agreed with its buyer.",
      id: "Setiap pesanan dikemas sesuai standar mutu yang disepakati dengan buyer.",
    },
    image: "/img/home/cold-storage.jpg",
    focus: "60% 50%",
    figure: figure("capacity"),
  },
  {
    id: "reach",
    title: { en: "Reach", id: "Jangkauan" },
    text: {
      en: "We want produce from local farmers to compete in the global market.",
      id: "Kami ingin hasil petani lokal mampu bersaing di pasar global.",
    },
    image: "/img/home/loading.jpg",
    focus: "50% 45%",
    figure: figure("markets"),
  },
];
