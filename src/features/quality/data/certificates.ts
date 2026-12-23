import type { L10n } from "@/shared/lib/localized";

export type Certificate = { id: string; name: L10n; file?: string; placeholder?: boolean };

/**
 * Placeholders until the client sends certificates and lab results (spec §11
 * items 7 and 9a). The client asked for ISO to be shown; put the PDF in
 * public/docs and set `file` once it arrives.
 */
export const CERTIFICATES: readonly Certificate[] = [
  { id: "iso", name: { en: "ISO certificate", id: "Sertifikat ISO" }, placeholder: true },
  { id: "certificate-2", name: { en: "Certificate 2", id: "Sertifikat 2" }, placeholder: true },
  { id: "certificate-3", name: { en: "Certificate 3", id: "Sertifikat 3" }, placeholder: true },
  { id: "lab-results", name: { en: "Lab results", id: "Hasil uji lab" }, placeholder: true },
];
