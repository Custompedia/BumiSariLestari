import { blankFile, type CertificateEntry } from "@cms/pages";
import type { PageContent } from "@/shared/cms";
import { pdfHref } from "@/shared/cms/page-content";
import type { L10n } from "@/shared/lib/localized";

/** `href`: address of the PDF, once there is one. */
export type Certificate = { name: L10n; href?: string; placeholder: boolean };

/**
 * Placeholders until the client sends certificates and lab results (spec §11
 * items 7 and 9a). The client asked for ISO to be shown. The real list, with
 * its PDFs, is filled in the dashboard.
 */
export const CERTIFICATES: readonly CertificateEntry[] = [
  { name: { en: "ISO certificate", id: "Sertifikat ISO" }, file: blankFile(), unconfirmed: true },
  { name: { en: "Certificate 2", id: "Sertifikat 2" }, file: blankFile(), unconfirmed: true },
  { name: { en: "Certificate 3", id: "Sertifikat 3" }, file: blankFile(), unconfirmed: true },
  { name: { en: "Lab results", id: "Hasil uji lab" }, file: blankFile(), unconfirmed: true },
];

export const certificatesOf = (c: PageContent): Certificate[] =>
  (c.certificates ?? CERTIFICATES).map(({ name, file, unconfirmed }) => ({ name, href: pdfHref(file), placeholder: unconfirmed }));
