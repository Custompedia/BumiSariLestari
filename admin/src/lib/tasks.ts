import { CalendarDots, Camera, CurrencyDollar, Question, Scales, type Icon } from '@phosphor-icons/react'
import type { ProductContent } from '../../../cms/content'
import type { ListItem } from './types'

/*
 * What people come to do with a product. A task opens the product list with a question on top ("Produk mana…?"); the
 * product picked then opens at that field (?isi=<field>). `missing` tells which products still lack it, for "Data yang
 * belum diisi" on the first page.
 */
export interface ProductTask {
  key: string
  icon: Icon
  /** the question above the list */
  ask: string
  /** the row on the first page: "Harga: 25 produk belum diisi" */
  todo: string
  field: string
  missing: (p: ListItem) => boolean
  /** what a product has now, beside its name */
  now: (p: ListItem) => string
}

const priceOf = (p: ListItem): ProductContent['price'] | null => {
  try {
    return p.price ? (JSON.parse(p.price) as ProductContent['price']) : null
  } catch {
    return null
  }
}
const num = (n: number) => n.toLocaleString('id-ID')
/** "USD 1,2–1,5 per kg", or "Belum ada harga". */
export function priceLabel(p: ListItem): string {
  const v = priceOf(p)
  if (!v || v.min === null) return 'Belum ada harga'
  return `USD ${num(v.min)}${v.max === null ? '' : `–${num(v.max)}`} per ${v.unit === 'kg' ? 'kg' : 'boks'}`
}

export const PRODUCT_TASKS: ProductTask[] = [
  { key: 'harga', icon: CurrencyDollar, ask: 'Produk mana yang mau diubah harganya?', todo: 'Harga', field: 'price', missing: (p) => priceOf(p)?.min == null, now: priceLabel },
  { key: 'foto', icon: Camera, ask: 'Produk mana yang mau diganti fotonya?', todo: 'Foto utama', field: 'photo', missing: (p) => !p.poster, now: (p) => (p.poster ? 'Sudah ada foto utama' : 'Belum ada foto utama') },
  { key: 'berat', icon: Scales, ask: 'Produk mana yang mau diisi berat kotornya?', todo: 'Berat kotor per boks', field: 'packing.0.grossWeightKg', missing: (p) => !p.weighed, now: (p) => (p.weighed ? 'Berat kotor sudah diisi' : 'Berat kotor belum diisi') },
  { key: 'panen', icon: CalendarDots, ask: 'Produk mana yang mau diisi bulan panennya?', todo: 'Bulan panen', field: 'harvestMonths', missing: (p) => !p.months, now: (p) => (p.months ? `${p.months} bulan dipilih` : 'Bulan panen belum diisi') },
  { key: 'pastikan', icon: Question, ask: 'Produk mana yang datanya sudah pasti?', todo: 'Data yang perlu dipastikan', field: 'unconfirmed', missing: (p) => !!p.unconfirmed, now: (p) => (p.unconfirmed ? 'Di website tertulis “Menunggu konfirmasi”' : 'Sudah pasti') },
]
export const productTask = (key: string | null) => PRODUCT_TASKS.find((t) => t.key === key)

/** The products the website shows or will show: not hidden, not thrown away. */
export const inUse = (p: ListItem) => p.state === 'published' || p.state === 'draft'
