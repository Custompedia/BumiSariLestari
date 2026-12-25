import { CENTER, tx, type Focus, type MediaMeta, type ProductContent, type Range as CmsRange } from "@cms/content";
import { libraryPhoto, type ImageSource } from "@/shared/ui/image-source";
import type { Product, Range } from "../types";

/*
 * A product as the CMS keeps it and as the pages use it. In the CMS a photo is an id of the library; the list that
 * ships with the site has paths instead, which the seed (admin/scripts/seed.mjs) uploads.
 */

type Media = Record<string, MediaMeta>;

/** Undefined when nothing was chosen, or the file is gone. */
function photo(id: string, media: Media, focus?: Focus): ImageSource | undefined {
  if (!id) return undefined;
  if (id.startsWith("/")) return id;
  return media[id] && libraryPhoto(id, media[id], focus);
}
/** An unfinished draft may lack a number: 0 in a preview, never on the live site (cms/checklist.ts). */
const range = ({ min, max }: CmsRange): Range => [min ?? 0, max ?? min ?? 0];
const optional = (text: ProductContent["size"]) => (text.en || text.id ? text : undefined);

export function fromContent(c: ProductContent, media: Media): Product {
  const image = photo(c.photo.id, media, c.photo.focus);
  const wide = photo(c.wide.id, media);
  const { min, max, incoterm, unit } = c.price;
  return {
    slug: c.slug,
    category: c.category,
    featured: c.featured,
    priority: c.priority,
    image,
    cutout: photo(c.cutout.id, media),
    wide: wide === undefined ? undefined : { src: wide, focus: `${c.wide.focus.x}% ${c.wide.focus.y}%` },
    name: c.name,
    summary: c.summary,
    size: c.size,
    packing: c.packing.map((k) => ({ label: k.label, netWeightKg: range(k.netWeightKg), grossWeightKg: k.grossWeightKg ?? undefined, unitsPerBox: optional(k.unitsPerBox) })),
    storageC: range(c.storageC),
    storageNote: optional(c.storageNote),
    shelfLifeDays: c.shelfLifeDays ?? 0,
    price: min === null ? undefined : { currency: "USD", incoterm, min, max: max ?? undefined, unit },
    harvestMonths: c.harvestMonths,
    placeholder: c.unconfirmed || undefined,
  };
}

/** The other way, for the seed: only for a product whose photos are paths. */
export function toContent(p: Product): ProductContent {
  const path = (src?: ImageSource) => (typeof src === "string" ? src : "");
  const [x, y] = p.wide?.focus.split(" ").map(parseFloat) ?? [CENTER.x, CENTER.y];
  const cmsRange = ([min, max]: Range): CmsRange => ({ min, max: max === min ? null : max });
  return {
    slug: p.slug,
    category: p.category,
    featured: p.featured,
    priority: p.priority,
    name: p.name,
    summary: p.summary,
    photo: { id: path(p.image), focus: { ...CENTER } },
    cutout: { id: path(p.cutout) },
    wide: { id: path(p.wide?.src), focus: { x, y } },
    size: p.size,
    packing: p.packing.map((k) => ({ label: k.label, netWeightKg: cmsRange(k.netWeightKg), grossWeightKg: k.grossWeightKg ?? null, unitsPerBox: k.unitsPerBox ?? tx() })),
    storageC: cmsRange(p.storageC),
    storageNote: p.storageNote ?? tx(),
    shelfLifeDays: p.shelfLifeDays,
    price: { min: p.price?.min ?? null, max: p.price?.max ?? null, incoterm: p.price?.incoterm ?? "FOB", unit: p.price?.unit ?? "kg" },
    harvestMonths: [...p.harvestMonths],
    unconfirmed: p.placeholder ?? false,
  };
}
