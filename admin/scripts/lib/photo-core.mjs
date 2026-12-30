/* One photo of a product replaced, live at once, over any stores that speak D1 and R2 (as seed-core.mjs). */
import { newPhotoId, storePhoto } from './seed-core.mjs'

export const PHOTO_FIELDS = { photo: 'Foto utama', cutout: 'Foto tanpa latar', wide: 'Foto besar' }
const WHO = 'custompedia'

/**
 * Only this photo changes, in the live content and in the draft, so unpublished work of the staff stays unpublished.
 * Where the website shows the same photo elsewhere (a page, another product), it changes there too. What was live is
 * kept under "Versi sebelumnya". A record that changed in the meantime is left alone and named in the error.
 */
export async function replacePhoto(stores, { slug, field, name, bytes }, { cms, photos }) {
  if (!Object.hasOwn(PHOTO_FIELDS, field)) throw new Error(`Jenis foto tidak dikenal: ${field}. Yang ada: ${Object.keys(PHOTO_FIELDS).join(', ')}.`)
  const { CONTENT_DB, MEDIA, ORIGINALS } = stores
  const one = (key, table, value) => CONTENT_DB.prepare(`SELECT ${key} AS ref, ${table === 'products' ? 'title' : 'key AS title'}, draft, published, published_at FROM ${table} WHERE ${key} = ?`).bind(value).first()
  const product = await CONTENT_DB.prepare('SELECT id, state, published FROM products WHERE slug = ?').bind(slug).first()
  if (!product) throw new Error(`Produk "${slug}" tidak ada.`)
  if (product.state !== 'published') throw new Error(`Produk "${slug}" sedang tidak tayang. Ganti fotonya di admin.`)
  const before = JSON.parse(product.published)[field].id
  const uses = async (key, table) => {
    if (!before) return []
    const { results } = await CONTENT_DB.prepare(`SELECT ${key} AS ref FROM ${table} WHERE published IS NOT NULL${table === 'products' ? " AND state = 'published'" : ''} AND instr(published, ?) > 0`).bind(`"${before}"`).all()
    return Promise.all(results.map(async (r) => ({ kind: table === 'products' ? 'product' : 'page', table, key, ...(await one(key, table, r.ref)) })))
  }
  const [products, pages] = await Promise.all([uses('id', 'products'), uses('key', 'pages')])
  const rows = [...products, ...pages]
  if (!rows.length) rows.push({ kind: 'product', table: 'products', key: 'id', ...(await one('id', 'products', product.id)) })

  const photo = { id: newPhotoId(name), name, bytes }
  const change = (json) => {
    if (before) return json.replaceAll(`"${before}"`, `"${photo.id}"`)
    const doc = JSON.parse(json)
    return JSON.stringify({ ...doc, [field]: { ...doc[field], id: photo.id } })
  }
  let files
  await storePhoto(stores, photo, { photos, who: WHO, starting: (w) => (files = w) }).catch(async (error) => {
    if (files) await Promise.allSettled([MEDIA.delete(files.keys), ORIGINALS.delete(files.originalKey)])
    throw error
  })

  const at = new Date().toISOString()
  const todo = rows.map((r) => ({ ...r, next: change(r.published) }))
  await CONTENT_DB.batch([
    ...todo.flatMap((r) => [
      CONTENT_DB.prepare(`UPDATE ${r.table} SET draft = ?, published = ?, updated_by = ?, updated_at = ?, published_at = ? WHERE ${r.key} = ? AND draft = ? AND published = ?`).bind(change(r.draft), r.next, WHO, at, at, r.ref, r.draft, r.published),
      ...cms.keepVersion(stores, { kind: r.kind, ref: String(r.ref), content: r.next, by: 'Custompedia', before: r, live: { table: r.table, key: r.key } }),
    ]),
    cms.bumpVersion(stores),
  ])
  // the photo stays in the library either way; the weekly cleanup removes it when nothing uses it
  const missed = []
  for (const r of todo) if ((await one(r.key, r.table, r.ref))?.published !== r.next) missed.push(r.title)
  if (missed.length) throw new Error(`Baru saja diubah orang lain, fotonya belum diganti di: ${missed.join(', ')}. Coba lagi.`)
  return { id: photo.id, before, where: todo.map((r) => r.title) }
}
