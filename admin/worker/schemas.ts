import { z } from 'zod'
import { CATEGORIES, INCOTERMS, PRICE_UNITS, PRODUCT_TEXT_MAX as MAX, type ProductContent } from '../../cms/content'
import { cleanLine, fieldsOf, type PageDoc, type PageKey } from '../../cms/pages'

/*
 * What the Worker accepts as a draft. A draft may be incomplete (empty texts, no photo yet): saving never blocks on
 * that, only Publish does (cms/checklist.ts). These schemas guard the shape, the lengths and the formats. They live
 * here and not in cms/ because the admin's Workers Build installs only admin/node_modules (zod).
 */

const str = (max: number) => z.string().max(max)
const tx = (max: number) => z.object({ en: str(max), id: str(max) })
const mediaId = z.string().regex(/^([a-z0-9-]{1,80})?$/)
const focus = z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
const photo = z.object({ id: mediaId })
const framed = z.object({ id: mediaId, focus })
const amount = (min: number, max: number) => z.number('Harus berupa angka.').min(min, `Paling kecil ${min}.`).max(max, `Paling besar ${max}.`).nullable()
const range = (min: number, max: number) => ({ min: amount(min, max), max: amount(min, max) })

export const slug = z
  .string()
  .min(1, 'Alamat halaman masih kosong: isi namanya dulu.')
  .max(100)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Alamat halaman hanya boleh huruf kecil, angka, dan tanda minus.')

export const productContent: z.ZodType<ProductContent> = z.object({
  slug,
  category: z.enum(CATEGORIES),
  featured: z.boolean(),
  priority: z.union([z.literal(1), z.literal(2)]),
  name: tx(MAX.name),
  summary: tx(MAX.summary),
  photo: framed,
  cutout: photo,
  wide: framed,
  size: tx(MAX.size),
  packing: z.array(z.object({ label: tx(MAX.label), netWeightKg: z.object(range(0, 100_000)), grossWeightKg: amount(0, 100_000), unitsPerBox: tx(MAX.unitsPerBox) })).max(10, 'Paling banyak 10 kemasan per produk.'),
  storageC: z.object(range(-60, 60)),
  storageNote: tx(MAX.storageNote),
  shelfLifeDays: amount(1, 3650),
  price: z.object({ ...range(0, 1_000_000), incoterm: z.enum(INCOTERMS), unit: z.enum(PRICE_UNITS) }),
  harvestMonths: z.array(z.number().int().min(1).max(12)).max(12).refine((m) => new Set(m).size === m.length, 'Ada bulan yang dobel.'),
  unconfirmed: z.boolean(),
})

const file = z.object({ file: mediaId, name: str(200) })

/** What a page may hold, from its list of fields (cms/pages.ts). A message names the field: the paths mean nothing to an editor. */
export function pageContent(key: PageKey): z.ZodType<PageDoc> {
  const shape = { text: {} as Record<string, ReturnType<typeof tx>>, photos: {} as Record<string, typeof framed>, lines: {} as Record<string, z.ZodType<string>>, flags: {} as Record<string, z.ZodBoolean>, files: {} as Record<string, typeof file> }
  const most = { markets: 0, certificates: 0 }
  for (const { field: f, under } of fieldsOf(key)) {
    const short = (max: number, extra = '') => z.string().max(max, `${under}: ${f.label}${extra} terlalu panjang, paling banyak ${max} karakter.`)
    if (f.kind === 'text') shape.text[f.key] = z.object({ en: short(f.max, ' (EN)'), id: short(f.max, ' (ID)') })
    else if (f.kind === 'photo') shape.photos[f.key] = framed
    else if (f.kind === 'line') shape.lines[f.key] = short(f.max).transform((v) => cleanLine(f.format, v))
    else if (f.kind === 'flag') shape.flags[f.key] = z.boolean()
    else if (f.kind === 'file') shape.files[f.key] = file
    else most[f.key] = f.max
  }
  const name = (max: number) => z.string().max(max, `Nama sertifikat terlalu panjang, paling banyak ${max} karakter.`)
  return z.object({
    text: z.object(shape.text),
    photos: z.object(shape.photos),
    lines: z.object(shape.lines),
    flags: z.object(shape.flags),
    files: z.object(shape.files),
    markets: z.array(z.object({ code: z.string().regex(/^([A-Z]{2})?$/), status: z.enum(['active', 'target']), side: z.enum(['left', 'right']) })).max(most.markets, `Paling banyak ${most.markets} negara.`),
    certificates: z.array(z.object({ name: z.object({ en: name(100), id: name(100) }), file, unconfirmed: z.boolean() })).max(most.certificates, `Paling banyak ${most.certificates} sertifikat.`),
  })
}

export const translation = z.object({ texts: z.array(z.object({ text: z.string().trim().min(1).max(2000), max: z.number().int().positive().max(2000) })).min(1).max(20) })

export const catalogueOrder = z.object({
  ids: z.array(z.number().int().positive()).max(500).refine((list) => new Set(list).size === list.length, 'Ada yang dobel di urutan ini.'),
})
