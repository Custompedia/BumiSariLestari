import type { PageContent } from "@/shared/cms";
import type { Locale } from "@/shared/i18n/config";
import type { L10n } from "./localized";

/** A number shown as proof (capacity, shelf life…). `placeholder` marks a value the client has not confirmed yet. */
export type Figure = {
  id: string;
  value: string | L10n;
  label: L10n;
  note?: L10n;
  placeholder?: boolean;
};

export type FigureItem = { id: string; value: string; label: string; note?: string; placeholder?: boolean };

/** The figures as the CMS has them, `figures.<id>.…` (cms/pages.ts). */
export const editedFigures = (c: PageContent, builtIn: readonly Figure[]): Figure[] =>
  builtIn.map(({ id, value, label, note, placeholder = false }) => ({
    id,
    value: typeof value === "string" ? c.line(`figures.${id}.value`, value) : c.text(`figures.${id}.value`, value),
    label: c.text(`figures.${id}.label`, label),
    note: note && c.text(`figures.${id}.note`, note),
    placeholder: c.flag(`figures.${id}.unconfirmed`, placeholder),
  }));

export const localizeFigures = (figures: readonly Figure[], lang: Locale): FigureItem[] =>
  figures.map((f) => ({
    id: f.id,
    value: typeof f.value === "string" ? f.value : f.value[lang],
    label: f.label[lang],
    note: f.note?.[lang],
    placeholder: f.placeholder,
  }));
