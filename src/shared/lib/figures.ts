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

export const localizeFigures = (figures: readonly Figure[], lang: Locale): FigureItem[] =>
  figures.map((f) => ({
    id: f.id,
    value: typeof f.value === "string" ? f.value : f.value[lang],
    label: f.label[lang],
    note: f.note?.[lang],
    placeholder: f.placeholder,
  }));
