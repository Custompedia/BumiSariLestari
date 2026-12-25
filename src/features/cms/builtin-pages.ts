import { CENTER, tx, type FramedPhoto, type Tx } from "@cms/content";
import { PAGE_KEYS, blankFile, fieldsOf, type PageDoc, type PageKey } from "@cms/pages";
import { CONTACT, MAPS_QUERY } from "@/shared/config/site";
import { PHOTOS, type PhotoKey } from "@/shared/config/photos";
import en from "@/shared/i18n/dictionaries/en.json";
import id from "@/shared/i18n/dictionaries/id.json";
import type { Figure } from "@/shared/lib/figures";
import { FOUNDED } from "@/features/about/data/company";
import { COLD, SCALE_FIGURES } from "@/features/about/data/figures";
import { PRINCIPLES } from "@/features/about/data/principles";
import { STAGES } from "@/features/export-process/data/stages";
import { EXPORT_STEPS, EXPORT_STEPS_PLACEHOLDER } from "@/features/export-process/data/steps";
import { MARKETS, TARGETS_PLACEHOLDER } from "@/features/markets/data/markets";
import { CATEGORY_TEXT } from "@/features/products/data/categories";
import { CERTIFICATES } from "@/features/quality/data/certificates";
import { QUALITY_FIGURES } from "@/features/quality/data/figures";

/*
 * What ships with the site, written the way the CMS keeps it: the seed (admin/scripts/seed.mjs) puts these documents
 * into the databases, so the dashboard starts with exactly what the site shows. A photo's id is its path here; the
 * seed uploads it. builtin-pages.test.ts checks that no field of cms/pages.ts is missing.
 */

const at = (dictionary: unknown, path: string) => path.split(".").reduce<unknown>((o, key) => (o as Record<string, unknown> | undefined)?.[key], dictionary);

const FIGURES: readonly Figure[] = [...SCALE_FIGURES, ...QUALITY_FIGURES];
const titled = (part: string, items: readonly { id: string; title: Tx; text: Tx }[]) =>
  Object.fromEntries(items.flatMap((i) => [[`${part}.${i.id}.title`, i.title] as const, [`${part}.${i.id}.text`, i.text] as const]));

/** Texts kept with the site's data; all others are in the dictionaries. */
const TEXT: PageDoc["text"] = {
  ...titled("principles", PRINCIPLES),
  ...titled("stages", STAGES),
  ...titled("steps", EXPORT_STEPS),
  ...Object.fromEntries(Object.entries(CATEGORY_TEXT).map(([category, text]) => [`categoryText.${category}`, text])),
  "contact.address": CONTACT.address,
};
const LINES: PageDoc["lines"] = {
  "founded.value": FOUNDED.value,
  "cold.from": COLD.from,
  "cold.to": COLD.to,
  "contact.whatsapp": CONTACT.whatsapp.replace(/\D/g, ""),
  "contact.email": CONTACT.email,
  "contact.instagram": CONTACT.instagram,
  "contact.maps": MAPS_QUERY,
};
const FLAGS: PageDoc["flags"] = {
  ...Object.fromEntries(STAGES.map((s) => [`stages.${s.id}.unconfirmed`, s.placeholder ?? false])),
  "founded.unconfirmed": FOUNDED.placeholder,
  "steps.unconfirmed": EXPORT_STEPS_PLACEHOLDER,
  "markets.unconfirmed": TARGETS_PLACEHOLDER,
  "contact.unconfirmed": CONTACT.placeholder,
};
for (const { id: name, value, label, note, placeholder } of FIGURES) {
  if (typeof value === "string") LINES[`figures.${name}.value`] = value;
  else TEXT[`figures.${name}.value`] = value;
  TEXT[`figures.${name}.label`] = label;
  if (note) TEXT[`figures.${name}.note`] = note;
  FLAGS[`figures.${name}.unconfirmed`] = placeholder ?? false;
}

function textOf(path: string) {
  const own = TEXT[path];
  if (own) return tx(own.en, own.id);
  const [inEn, inId] = [at(en, path), at(id, path)];
  return typeof inEn === "string" && typeof inId === "string" ? tx(inEn, inId) : undefined;
}

function photoOf(key: string): FramedPhoto | undefined {
  const photo: { src: string; focus?: string } | undefined = PHOTOS[key as PhotoKey];
  if (!photo) return undefined;
  const [x, y] = photo.focus?.split(" ").map(parseFloat) ?? [CENTER.x, CENTER.y];
  return { id: photo.src, focus: { x, y } };
}

export function builtInPage(key: PageKey): PageDoc {
  const doc: PageDoc = { text: {}, photos: {}, lines: {}, flags: {}, files: {}, markets: [], certificates: [] };
  const known = <T>(field: string, value: T | undefined): T => {
    if (value === undefined) throw new Error(`cms/pages.ts has the field ${field} (${key}), but the site ships no content for it`);
    return value;
  };
  for (const { field: f } of fieldsOf(key)) {
    if (f.kind === "text") doc.text[f.key] = known(f.key, textOf(f.key));
    else if (f.kind === "photo") doc.photos[f.key] = known(f.key, photoOf(f.key));
    else if (f.kind === "line") doc.lines[f.key] = known(f.key, LINES[f.key]);
    else if (f.kind === "flag") doc.flags[f.key] = known(f.key, FLAGS[f.key]);
    else if (f.kind === "file") doc.files[f.key] = blankFile();
    else if (f.key === "markets") doc.markets = MARKETS.map((m) => ({ ...m }));
    else doc.certificates = CERTIFICATES.map((c) => ({ name: tx(c.name.en, c.name.id), file: blankFile(), unconfirmed: c.unconfirmed }));
  }
  return doc;
}

export const builtInPages = () => Object.fromEntries(PAGE_KEYS.map((key) => [key, builtInPage(key)])) as Record<PageKey, PageDoc>;
