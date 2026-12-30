import { LANGS, type Lang, type ProductContent, type Range, type Tx } from './content'

/*
 * What still stops Publish: the same list in the dashboard (live, as the user types) and in the Worker (the real
 * check). A draft may be saved incomplete; to go live every text needs both languages. Each issue names its field as a
 * dot path ("name", "packing.0.label") that the editor marks with data-field, and the languages still empty ([] when
 * the issue is not about a language).
 */

export interface Issue {
  field: string
  label: string
  langs: Lang[]
  /** the whole row, when "<label>: belum diisi" does not say it */
  text?: string
}

export const emptyIn = (t: Tx): Lang[] => LANGS.filter((l) => !t[l].trim())
const langNames = (langs: Lang[]) => (langs.length === LANGS.length ? '' : langs[0] === 'en' ? 'bahasa Inggris ' : 'bahasa Indonesia ')

export function collect() {
  const out: Issue[] = []
  /** a text both languages need */
  const text = (field: string, label: string, t: Tx) => {
    const langs = emptyIn(t)
    if (langs.length) out.push({ field, label, langs })
  }
  /** anything else that must hold; `label` says what is wrong */
  const need = (field: string, label: string, ok: unknown) => {
    if (!ok) out.push({ field, label, langs: [] })
  }
  /** a text that may stay empty, but not in one language only */
  const both = (field: string, label: string, t: Tx) => {
    if (emptyIn(t).length === 1) text(field, label, t)
  }
  /** a range that may stay empty, but not run backwards */
  const upward = (field: string, label: string, r: Range) => need(field, `${label}: angka “sampai” lebih kecil dari angka awal`, r.max === null || r.min === null || r.max >= r.min)
  return { out, text, both, need, upward }
}

/** "Nama: bahasa Inggris belum diisi", "Ringkasan: belum diisi", "Foto utama belum dipilih". */
export const issueText = (i: Issue) => i.text ?? (i.langs.length ? `${i.label}: ${langNames(i.langs)}belum diisi` : i.label)

/** The Worker's refusal: the first three, then how many more. */
export const issuesMessage = (issues: Issue[]) =>
  `Lengkapi dulu: ${issues.slice(0, 3).map(issueText).join('; ')}${issues.length > 3 ? ` dan ${issues.length - 3} lainnya` : ''}.`

export function productIssues(p: ProductContent): Issue[] {
  const c = collect()
  c.text('name', 'Nama produk', p.name)
  c.text('summary', 'Ringkasan', p.summary)
  c.need('photo', 'Tampil di beranda butuh foto utama', !p.featured || p.photo.id)
  c.text('size', 'Ukuran', p.size)
  c.need('storageC', 'Suhu simpan belum diisi', p.storageC.min !== null)
  c.upward('storageC', 'Suhu simpan', p.storageC)
  c.both('storageNote', 'Catatan suhu', p.storageNote)
  c.need('shelfLifeDays', 'Daya simpan belum diisi', p.shelfLifeDays !== null)
  c.need('packing', 'Kemasan belum diisi', p.packing.length)
  p.packing.forEach((k, i) => {
    const at = `packing.${i}`
    const name = `Kemasan ${i + 1}`
    const heaviest = k.netWeightKg.max ?? k.netWeightKg.min
    c.text(`${at}.label`, `${name}: nama`, k.label)
    c.need(`${at}.netWeightKg`, `${name}: berat bersih belum diisi`, k.netWeightKg.min !== null)
    c.upward(`${at}.netWeightKg`, `${name}: berat bersih`, k.netWeightKg)
    c.need(`${at}.grossWeightKg`, `${name}: berat kotor lebih kecil dari berat bersih`, k.grossWeightKg === null || heaviest === null || k.grossWeightKg >= heaviest)
    c.both(`${at}.unitsPerBox`, `${name}: isi per boks`, k.unitsPerBox)
  })
  c.need('price', 'Harga: isi angka awalnya dulu', p.price.min !== null || p.price.max === null)
  c.upward('price', 'Harga', p.price)
  return c.out
}
