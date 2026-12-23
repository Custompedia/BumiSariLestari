import type { L10n } from "@/shared/lib/localized";

export type Stage = {
  id: "sorting" | "quality-control" | "packing" | "shipping";
  title: L10n;
  text: L10n;
  image: string;
  /** Keeps the subject in view when the photo is cropped (CSS object-position). */
  focus?: string;
  /** Text not taken from the company profile, waiting for the client's confirmation. */
  placeholder?: boolean;
};

/**
 * How We Work (spec §6a item 6): sorting → quality control → packing →
 * shipping. Sorting, packing and shipping are "What we do" from the company
 * profile (docs/BSL.pdf p.3 and p.11). Quality control was added at the
 * client's request; its text follows the profile ("final inspection during
 * the packaging process") and waits for confirmation.
 */
export const STAGES: readonly Stage[] = [
  {
    id: "sorting",
    image: "/img/home/melon-packing.jpg",
    focus: "50% 35%",
    title: { en: "Sorting", id: "Penyortiran" },
    text: {
      en: "Fruits and vegetables sourced directly from farmers go through a manual and systematic sorting process.",
      id: "Buah dan sayur dari petani masuk melalui proses penyortiran secara manual dan sistematis.",
    },
  },
  {
    id: "quality-control",
    image: "/img/home/weighing-wide.jpg",
    focus: "50% 70%",
    title: { en: "Quality Control", id: "Quality Control" },
    text: {
      en: "Before packing, every lot gets a final inspection for size, ripeness and visible defects against the grade agreed with the buyer.",
      id: "Sebelum dikemas, setiap lot melewati pemeriksaan akhir untuk ukuran, kematangan, dan cacat fisik sesuai grade yang disepakati dengan buyer.",
    },
    placeholder: true,
  },
  {
    id: "packing",
    image: "/img/home/packing-line.jpg",
    title: { en: "Packaging", id: "Pengemasan" },
    text: {
      en: "Sorted produce is carefully packed according to quality standards and buyer requirements.",
      id: "Buah dan sayur yang telah disortir dikemas sesuai standar kualitas dan kebutuhan buyer.",
    },
  },
  {
    id: "shipping",
    image: "/img/home/loading.jpg",
    focus: "50% 32%",
    title: { en: "Shipping", id: "Pengiriman" },
    text: {
      en: "Packed produce is delivered to buyers or business partners for further distribution.",
      id: "Produk yang telah dikemas dikirim kepada buyer atau mitra bisnis untuk didistribusikan lebih lanjut.",
    },
  },
];
