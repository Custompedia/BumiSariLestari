import type { PageContent, Photo } from "@/shared/cms";
import type { L10n } from "@/shared/lib/localized";

export type ExportStep = { id: "quote" | "order" | "harvest" | "control" | "documents" | "shipping"; title: L10n; text: L10n; photo: Photo };

/** From first contact to delivery (spec §6). Not in the company profile: waits for the client's confirmation. */
export const EXPORT_STEPS_PLACEHOLDER = true;
export const EXPORT_STEPS: readonly Omit<ExportStep, "photo">[] = [
  {
    id: "quote",
    title: { en: "Quotation and sample", id: "Penawaran dan sampel" },
    text: { en: "Tell us the product, quantity and destination. We reply with a price and can arrange a sample.", id: "Sampaikan produk, jumlah, dan negara tujuan. Kami membalas dengan harga dan bisa menyiapkan sampel." },
  },
  {
    id: "order",
    title: { en: "Purchase order", id: "Purchase order" },
    text: { en: "We agree on grade, packing, incoterm and schedule, then confirm the order.", id: "Grade, kemasan, incoterm, dan jadwal disepakati, lalu pesanan dikonfirmasi." },
  },
  {
    id: "harvest",
    title: { en: "Harvest and sorting", id: "Panen dan sortir" },
    text: { en: "Farmers harvest for your order and the first selection happens in the field.", id: "Petani memanen untuk pesanan Anda dan seleksi pertama dilakukan di lahan." },
  },
  {
    id: "control",
    title: { en: "Quality control", id: "Quality control" },
    text: { en: "Every lot is checked again against the agreed grade.", id: "Setiap lot diperiksa lagi sesuai grade yang disepakati." },
  },
  {
    id: "documents",
    title: { en: "Packing and documents", id: "Kemas dan dokumen" },
    text: { en: "We pack the order and prepare the phytosanitary certificate, certificate of origin and packing list.", id: "Pesanan dikemas, dan sertifikat fitosanitari, surat keterangan asal, serta packing list disiapkan." },
  },
  {
    id: "shipping",
    title: { en: "Sea or air freight", id: "Kirim lewat laut atau udara" },
    text: { en: "The shipment leaves for the port or airport and on to you.", id: "Kiriman berangkat ke pelabuhan atau bandara, lalu ke tempat Anda." },
  },
];

export const stepsOf = (c: PageContent): { steps: ExportStep[]; placeholder: boolean } => ({
  steps: EXPORT_STEPS.map(({ id, title, text }) => ({ id, title: c.text(`steps.${id}.title`, title), text: c.text(`steps.${id}.text`, text), photo: c.photo(`steps.${id}`) })),
  placeholder: c.flag("steps.unconfirmed", EXPORT_STEPS_PLACEHOLDER),
});
