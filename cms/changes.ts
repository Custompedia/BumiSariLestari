import type { ProductContent } from './content'
import { fieldsOf, type Field, type PageDoc, type PageKey } from './pages'

/* What differs between two published versions, in the words of the dashboard: "Harga, Foto utama". */

const PRODUCT_LABEL: Record<keyof ProductContent, string> = {
  slug: 'Alamat halaman', category: 'Kategori', featured: 'Tampil di Beranda', priority: 'Produk unggulan', name: 'Nama', summary: 'Ringkasan', photo: 'Foto utama', cutout: 'Foto tanpa latar', wide: 'Foto besar',
  size: 'Ukuran', packing: 'Kemasan', storageC: 'Suhu simpan', storageNote: 'Catatan suhu', shelfLifeDays: 'Daya simpan', price: 'Harga', harvestMonths: 'Bulan panen', unconfirmed: 'Label “Menunggu konfirmasi”',
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

export const productChanges = (a: ProductContent, b: ProductContent): string[] =>
  (Object.keys(PRODUCT_LABEL) as (keyof ProductContent)[]).filter((k) => !same(a[k], b[k])).map((k) => PRODUCT_LABEL[k])

const valueOf = (d: PageDoc, f: Field): unknown => (f.kind === 'list' ? d[f.key] : d[({ text: 'text', photo: 'photos', line: 'lines', flag: 'flags', file: 'files' } as const)[f.kind]][f.key])

/** The sections that differ. */
export const pageChanges = (key: PageKey, a: PageDoc, b: PageDoc): string[] => [...new Set(fieldsOf(key).filter(({ field }) => !same(valueOf(a, field), valueOf(b, field))).map(({ section }) => section))]
