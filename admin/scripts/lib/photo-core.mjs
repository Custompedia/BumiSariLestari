/* One photo of a product replaced, live at once, over any stores that speak D1 and R2 (as seed-core.mjs). */
import { newPhotoId, storePhoto } from './seed-core.mjs'

export const PHOTO_FIELDS = { photo: 'Foto utama', cutout: 'Foto tanpa latar', wide: 'Foto besar' }
const WHO = 'custompedia'

/**
 * Only this photo changes, in the live content and in the draft, so unpublished work of the staff stays unpublished.
 * What was live is kept under "Versi sebelumnya". Refused when the product changed in the meantime.
 */
export async function replacePhoto(stores, { slug, field, name, bytes }, { cms, photos }) {
  if (!Object.hasOwn(PHOTO_FIELDS, field)) throw new Error(`Jenis foto tidak dikenal: ${field}. Yang ada: ${Object.keys(PHOTO_FIELDS).join(', ')}.`)
  const { CONTENT_DB, MEDIA, ORIGINALS } = stores
  const read = () => CONTENT_DB.prepare('SELECT id, title, state, draft, published, published_at FROM products WHERE slug = ?').bind(slug).first()
  const row = await read()
  if (!row) throw new Error(`Produk "${slug}" tidak ada.`)
  if (row.state !== 'published') throw new Error(`Produk "${slug}" sedang tidak tayang. Ganti fotonya di admin.`)

  const photo = { id: newPhotoId(name), name, bytes }
  const change = (json) => {
    const doc = JSON.parse(json)
    return JSON.stringify({ ...doc, [field]: { ...doc[field], id: photo.id } })
  }
  const [draft, published] = [change(row.draft), change(row.published)]
  let files
  await storePhoto(stores, photo, { photos, who: WHO, starting: (w) => (files = w) }).catch(async (error) => {
    if (files) await Promise.allSettled([MEDIA.delete(files.keys), ORIGINALS.delete(files.originalKey)])
    throw error
  })

  const at = new Date().toISOString()
  await CONTENT_DB.batch([
    CONTENT_DB.prepare("UPDATE products SET draft = ?, published = ?, updated_by = ?, updated_at = ?, published_at = ? WHERE id = ? AND state = 'published' AND draft = ? AND published = ?").bind(draft, published, WHO, at, at, row.id, row.draft, row.published),
    cms.bumpVersion(stores),
    ...cms.keepVersion(stores, { kind: 'product', ref: String(row.id), content: published, by: 'Custompedia', before: row, live: { table: 'products', key: 'id' } }),
  ])
  // the photo stays in the library either way; the weekly cleanup removes it when nothing uses it
  if ((await read())?.published !== published) throw new Error(`Produk "${slug}" baru saja diubah orang lain, fotonya belum diganti. Coba lagi.`)
  return { id: photo.id, title: row.title, before: JSON.parse(row.published)[field].id }
}
