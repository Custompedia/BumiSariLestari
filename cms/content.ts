/*
 * The CMS content as the dashboard writes it and the website reads it. Plain types and small helpers, no dependencies:
 * the admin Worker, the dashboard and the website (as `@cms/*`) all import this folder. Interface labels stay in the
 * website's dictionaries.
 */

export type Lang = 'en' | 'id'
/** One text in both languages. */
export type Tx = { en: string; id: string }
/** Where a record stands: Draft → Tayang (published) → Diturunkan (taken_down); Trash (trashed). */
export type RecordState = 'draft' | 'published' | 'taken_down' | 'trashed'

/** An uploaded image as the website needs it: size, dominant colour (`c`) and the widths in R2 (`s`). */
export interface MediaMeta {
  w: number
  h: number
  c: string
  s: number[]
}
/** The standard widths of an upload, never wider than the image itself (the website's own photos use the same ones). */
export const MEDIA_WIDTHS = [640, 1080, 1600, 2400]
/** The longest side an upload keeps; its widest size is at most the last of MEDIA_WIDTHS. */
export const MEDIA_MAX_SIDE = 3600

/** Indonesian first: the order the dashboard asks for them and lists what is missing. */
export const LANGS: Lang[] = ['id', 'en']
export const tx = (en = '', id = ''): Tx => ({ en, id })

/** "Ubi Ungu" -> "ubi-ungu" (addresses). */
export const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '')

/**
 * `items` in the order of `keys`; whatever is not in it keeps its own order, after the rest.
 */
export function inOrder<T, K>(items: T[], keys: readonly K[], keyOf: (item: T) => K): T[] {
  const place = new Map(keys.map((k, i) => [k, i]))
  const rank = (item: T) => place.get(keyOf(item)) ?? Infinity
  return [...items].sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)))
}

// --- photos -------------------------------------------------------------------------------------------------------

/** The spot of a photo that stays in view when the website crops it, in percent of its width and height. */
export type Focus = { x: number; y: number }
export const CENTER: Focus = { x: 50, y: 50 }
/** CSS object-position for a focus: { x: 44, y: 50 } -> "44% 50%". */
export const objectPosition = (f: Focus) => `${Math.round(f.x)}% ${Math.round(f.y)}%`
/** A library photo by its media id ('' = none). Its description on the website is the product's name. */
export interface Photo {
  id: string
}
/** A photo the website crops, with its focal point. */
export interface FramedPhoto extends Photo {
  focus: Focus
}
const framed = (): FramedPhoto => ({ id: '', focus: { ...CENTER } })

/** Every photo id in a document. A photo is an object with a string `id`; a text (Tx) has an `id` too, but always with `en`. */
export const photoId = (o: object): string => ('id' in o && !('en' in o) && typeof o.id === 'string' ? o.id : '')

// --- products -----------------------------------------------------------------------------------------------------

export const CATEGORIES = ['fruits', 'vegetables', 'tubers'] as const
export type Category = (typeof CATEGORIES)[number]
export const INCOTERMS = ['FOB', 'CIF'] as const
export const PRICE_UNITS = ['kg', 'box'] as const

/** A number or a range: `max` null = one number only, `min` null = not filled in yet. */
export type Range = { min: number | null; max: number | null }

export interface Packing {
  /** "10 kg box" */
  label: Tx
  netWeightKg: Range
  /** null = the website says it awaits confirmation */
  grossWeightKg: number | null
  /** "4–5 pcs"; may stay empty */
  unitsPerBox: Tx
}

export interface ProductContent {
  /** /<lang>/products/<slug>; fixed from the first Publish on */
  slug: string
  category: Category
  /** a full-screen photo in "The Harvest" on the home page */
  featured: boolean
  /** the client's own ranking; 1 with a cut-out is on the wheel at the top of the Products page */
  priority: 1 | 2
  name: Tx
  summary: Tx
  photo: FramedPhoto
  /** the product without its background, for the wheel, the cards and the quote form */
  cutout: Photo
  /** a large photo for the home page and the product page; empty = `photo` */
  wide: FramedPhoto
  /** weight or count a buyer grades by: "9–14 pcs per kg" */
  size: Tx
  packing: Packing[]
  storageC: Range
  /** anything to add to it: "9°C in the container"; may stay empty */
  storageNote: Tx
  shelfLifeDays: number | null
  /** in USD; no `min` = "price on request" */
  price: Range & { incoterm: (typeof INCOTERMS)[number]; unit: (typeof PRICE_UNITS)[number] }
  /** 1–12; empty = no season shown */
  harvestMonths: number[]
  /** shows the "to be confirmed" label */
  unconfirmed: boolean
}

export const blankPacking = (): Packing => ({ label: tx(), netWeightKg: { min: null, max: null }, grossWeightKg: null, unitsPerBox: tx() })

export const blankProduct = (): ProductContent => ({
  slug: '',
  category: 'fruits',
  featured: false,
  priority: 2,
  name: tx(),
  summary: tx(),
  photo: framed(),
  cutout: { id: '' },
  wide: framed(),
  size: tx(),
  packing: [blankPacking()],
  storageC: { min: 8, max: 10 },
  storageNote: tx(),
  shelfLifeDays: 7,
  price: { min: null, max: null, incoterm: 'FOB', unit: 'kg' },
  harvestMonths: [],
  unconfirmed: false,
})

/** The longest each bilingual text of a product may be, by its field's name. */
export const PRODUCT_TEXT_MAX = { name: 80, summary: 400, size: 120, storageNote: 120, label: 80, unitsPerBox: 80 } as const
