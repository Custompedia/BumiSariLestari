import type { PageContent, Photo } from "@/shared/cms";
import type { L10n } from "@/shared/lib/localized";

export type Stage = {
  id: "sorting" | "quality-control" | "packing" | "shipping";
  title: L10n;
  text: L10n;
  photo: Photo;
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
export const STAGES: readonly Omit<Stage, "photo">[] = [
  {
    id: "sorting",
    title: { en: "Sorting", id: "Penyortiran" },
    text: {
      en: "Fruits and vegetables sourced directly from farmers go through a manual and systematic sorting process.",
      id: "Buah dan sayur dari petani masuk melalui proses penyortiran secara manual dan sistematis.",
    },
  },
  {
    id: "quality-control",
    title: { en: "Quality Control", id: "Quality Control" },
    text: {
      en: "Before packing, every lot gets a final inspection for size, ripeness and visible defects against the grade agreed with the buyer.",
      id: "Sebelum dikemas, setiap lot melewati pemeriksaan akhir untuk ukuran, kematangan, dan cacat fisik sesuai grade yang disepakati dengan buyer.",
    },
    placeholder: true,
  },
  {
    id: "packing",
    title: { en: "Packaging", id: "Pengemasan" },
    text: {
      en: "Sorted produce is carefully packed according to quality standards and buyer requirements.",
      id: "Buah dan sayur yang telah disortir dikemas sesuai standar kualitas dan kebutuhan buyer.",
    },
  },
  {
    id: "shipping",
    title: { en: "Shipping", id: "Pengiriman" },
    text: {
      en: "Packed produce is delivered to buyers or business partners for further distribution.",
      id: "Produk yang telah dikemas dikirim kepada buyer atau mitra bisnis untuk didistribusikan lebih lanjut.",
    },
  },
];

export const stagesOf = (c: PageContent): Stage[] =>
  STAGES.map(({ id, title, text, placeholder = false }) => ({
    id,
    title: c.text(`stages.${id}.title`, title),
    text: c.text(`stages.${id}.text`, text),
    photo: c.photo(`stages.${id}`),
    placeholder: c.flag(`stages.${id}.unconfirmed`, placeholder),
  }));
