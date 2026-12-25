import { blankPacking, blankProduct, type ProductContent } from "@cms/content";
import type { PageDoc } from "@cms/pages";

/*
 * Published content keeps the shape it had when it was published. When a later release adds a field, older rows lack
 * it: asProduct completes it, so the pages can rely on every field being there; asPage only leaves out what is not
 * usable, because a field a page lacks is shown as it ships with the site (page-content.ts).
 */

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
/** The numbers of a document that may be empty (null); `fill` cannot tell their type from a blank one. */
const NUMBERS = ["min", "max", "grossWeightKg", "shelfLifeDays"];

/** `value` with everything `shape` has and it lacks. Extra fields stay. */
function fill(shape: unknown, value: unknown): unknown {
  if (Array.isArray(shape)) return Array.isArray(value) ? (shape.length ? value.map((v) => fill(shape[0], v)) : value) : [];
  if (isObject(shape)) {
    const given = isObject(value) ? value : {};
    return {
      ...given,
      ...Object.fromEntries(Object.entries(shape).map(([k, s]) => [k, NUMBERS.includes(k) ? (typeof given[k] === "number" ? given[k] : null) : fill(s, given[k])])),
    };
  }
  return typeof value === typeof shape ? value : shape;
}

const PRODUCT = { ...blankProduct(), packing: [blankPacking()] };

/** Null when it cannot be shown at all: a product without an address. */
export const asProduct = (v: unknown) => (isObject(v) && v.slug ? (fill(PRODUCT, v) as ProductContent) : null);

const isText = (v: unknown) => isObject(v) && typeof v.en === "string" && typeof v.id === "string";
const isFile = (v: unknown) => isObject(v) && typeof v.file === "string";
const isPhoto = (v: unknown) => isObject(v) && typeof v.id === "string" && isObject(v.focus) && typeof v.focus.x === "number" && typeof v.focus.y === "number";
const isMarket = (v: unknown) => isObject(v) && typeof v.code === "string" && typeof v.status === "string";
const isCertificate = (v: unknown) => isObject(v) && isText(v.name) && isFile(v.file);

/** The usable parts of a page; null when it is no page at all. */
export function asPage(v: unknown): PageDoc | null {
  if (!isObject(v)) return null;
  const part = (key: keyof PageDoc, ok: (x: unknown) => boolean) => Object.fromEntries(Object.entries(isObject(v[key]) ? v[key] : {}).filter(([, x]) => ok(x)));
  const list = (key: keyof PageDoc, ok: (x: unknown) => boolean) => (Array.isArray(v[key]) ? v[key].filter(ok) : []);
  return {
    text: part("text", isText),
    photos: part("photos", isPhoto),
    lines: part("lines", (x) => typeof x === "string"),
    flags: part("flags", (x) => typeof x === "boolean"),
    files: part("files", isFile),
    markets: list("markets", isMarket),
    certificates: list("certificates", isCertificate),
  } as PageDoc;
}
