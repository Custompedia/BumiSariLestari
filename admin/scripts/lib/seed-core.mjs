/*
 * The seed itself, over any stores that speak D1 and R2: the local ones, Cloudflare's, or the tests' (test-seed.mjs).
 * Nothing is written until every document passes the Worker's schemas and the Publish checklists.
 *
 *   stores: { CONTENT_DB, MEDIA_DB, MEDIA, ORIGINALS }
 *   photos: { read(path) -> bytes, resize(bytes) -> { w, h, color, variants: [{ w, bytes }] } }
 *   cms:    the module of bundle.mjs
 */
import { randomBytes } from 'node:crypto'

/** "25 produk, 7 halaman, 70 foto" of what `counts` returns */
export const say = (n) => `${n.products} produk, ${n.pages} halaman, ${n.media} foto`

const WHO = 'seed'
const FOREVER = 'public, max-age=31536000, immutable' // as the Worker sets it: a file never changes under its name
const TYPES = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', avif: 'image/avif' }

/**
 * A few at a time: resizing fills the CPU, and uploads the connection. After a failure (or `signal`) nothing new
 * starts, and it throws only once the running ones are done: whatever is cleaned up then is not written again.
 */
async function pool(items, size, signal, work) {
  const queue = [...items]
  let failed = false
  const lanes = await Promise.allSettled(Array.from({ length: Math.min(size, queue.length) }, async () => {
    while (queue.length && !failed) {
      try {
        signal?.throwIfAborted()
        await work(queue.shift())
      } catch (error) {
        failed = true
        throw error
      }
    }
  }))
  const bad = lanes.find((l) => l.status === 'rejected')
  if (bad) throw bad.reason
}

/** Photos of the same product often share one file name: the folder says which one it is. */
const ROLE = [[/\/cutouts\//, '-tanpa-latar'], [/\/harvest\//, '-besar'], [/\/categories\//, '-kategori']]
/** "/img/cutouts/products/salak.png" -> "salak-tanpa-latar.png", the name shown in Media. */
export function fileName(path) {
  const base = path.slice(path.lastIndexOf('/') + 1)
  const role = ROLE.find(([folder]) => folder.test(path))?.[1] ?? ''
  return base.replace(/(\.[a-z0-9]+)$/i, `${role}$1`)
}
/**
 * "salak-tanpa-latar.png" -> "salak-tanpa-latar-3fa9c1d2". Random, as the Worker's: no two runs share a photo, so a
 * run that fails can only clean up its own.
 */
export function newPhotoId(name) {
  const base = name.replace(/\.[a-z0-9]+$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
  return `${base || 'image'}-${randomBytes(4).toString('hex')}`
}

const PHOTO_FIELDS = ['photo', 'cutout', 'wide']

/**
 * The products and pages that ship with the website, with library photo ids, checked. Throws with every problem when
 * one would not publish.
 */
export async function prepare(cms, photos) {
  const content = cms.PRODUCTS.map((p) => structuredClone(cms.toContent(p)))
  const pageDocs = cms.builtInPages()
  const library = new Map() // path -> { path, id, name, bytes }
  const store = (photo) => {
    const path = photo.id
    if (!path) return
    if (!library.has(path)) library.set(path, { path, id: newPhotoId(fileName(path)), name: fileName(path) })
    photo.id = library.get(path).id
  }
  for (const p of content) for (const field of PHOTO_FIELDS) store(p[field])
  for (const doc of Object.values(pageDocs)) Object.values(doc.photos).forEach(store)
  await Promise.all([...library.values()].map(async (p) => (p.bytes = await photos.read(p.path))))

  const problems = []
  // the documents as the Worker would store them: a later save without changes then stays "tidak ada perubahan"
  const products = content.map((doc) => {
    const parsed = cms.schemas.productContent.safeParse(doc)
    if (!parsed.success) {
      for (const i of parsed.error.issues) problems.push(`Produk ${doc.slug}: ${i.path.join('.')}: ${i.message}`)
      return doc
    }
    for (const i of cms.checklist.productIssues(parsed.data)) problems.push(`Produk ${doc.slug}: ${cms.checklist.issueText(i)}`)
    return parsed.data
  })
  const pages = cms.PAGE_KEYS.map((key) => {
    const { title } = cms.PAGES[key]
    const parsed = cms.schemas.pageContent(key).safeParse(pageDocs[key])
    if (!parsed.success) {
      for (const i of parsed.error.issues) problems.push(`Halaman ${title}: ${i.path.join('.')}: ${i.message}`)
      return { key, doc: pageDocs[key] }
    }
    for (const i of cms.pageIssues(key, parsed.data)) problems.push(`Halaman ${title}: ${cms.checklist.issueText(i)}`)
    return { key, doc: parsed.data }
  })
  if (problems.length) throw new Error(`Data awal belum memenuhi syarat Publish, tidak ada yang ditulis:\n- ${problems.join('\n- ')}`)
  return { products, pages, photos: [...library.values()] }
}

/** How many rows there are: { products, pages, media }. */
export async function counts({ CONTENT_DB, MEDIA_DB }) {
  const n = async (db, table) => Number((await db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first()).n)
  const [products, pages, media] = await Promise.all([n(CONTENT_DB, 'products'), n(CONTENT_DB, 'pages'), n(MEDIA_DB, 'media')])
  return { products, pages, media }
}

const objectKeys = (id, widths) => widths.map((w) => `media/${id}-${w}.webp`)

/** Empty the content and the photo library (never the accounts). */
export async function reset(stores, { cms }) {
  const { CONTENT_DB } = stores
  await CONTENT_DB.batch([...['products', 'pages', 'catalogue_order', 'previews', 'versions'].map((t) => CONTENT_DB.prepare(`DELETE FROM ${t}`)), cms.bumpVersion(stores)])
  await deletePhotos(stores)
}

async function deletePhotos({ MEDIA_DB, MEDIA, ORIGINALS }) {
  const { results } = await MEDIA_DB.prepare('SELECT id, sizes, original_key FROM media').all()
  for (const m of results) {
    await MEDIA.delete(objectKeys(m.id, JSON.parse(m.sizes)))
    if (m.original_key) await ORIGINALS.delete(m.original_key)
    await MEDIA_DB.prepare('DELETE FROM media WHERE id = ?').bind(m.id).run()
  }
}

/** One photo { id, name, bytes } into the library; `starting` hears which files are about to be written. */
export async function storePhoto({ MEDIA_DB, MEDIA, ORIGINALS }, p, { photos, who, starting }) {
  const { w, h, color, variants } = await photos.resize(p.bytes)
  const originalKey = `${p.id}/${p.name.replace(/[^\w.-]+/g, '_')}`
  const keys = objectKeys(p.id, variants.map((v) => v.w))
  starting({ id: p.id, keys, originalKey })
  await Promise.all(variants.map((v, i) => MEDIA.put(keys[i], v.bytes, { httpMetadata: { contentType: 'image/webp', cacheControl: FOREVER } })))
  const type = TYPES[p.name.split('.').pop().toLowerCase()] ?? 'application/octet-stream'
  await ORIGINALS.put(originalKey, p.bytes, { httpMetadata: { contentType: type } })
  await MEDIA_DB.prepare('INSERT INTO media (id, filename, w, h, color, sizes, bytes, original_bytes, original_key, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(p.id, p.name, w, h, color, JSON.stringify(variants.map((v) => v.w)), variants.reduce((s, v) => s + v.bytes.byteLength, 0), p.bytes.byteLength, originalKey, who)
    .run()
}

const LEFTOVER_MINUTES = 15

/**
 * Uploads of an earlier seed that broke off (connection lost, window closed): no content at all, and every one is
 * the seed's own and not recent. Recent ones may belong to a seed that is running in another window.
 */
async function onlyLeftovers({ MEDIA_DB }, n) {
  if (n.products || n.pages || !n.media) return false
  const { others, newest } = await MEDIA_DB.prepare("SELECT SUM(created_by IS NOT 'seed') AS others, MAX(created_at) AS newest FROM media").first()
  if (Number(others)) return false
  if (Date.now() - Date.parse(newest) < LEFTOVER_MINUTES * 60_000)
    throw new Error(`Ada ${n.media} foto dari pengisian yang baru saja berjalan. Kalau tidak ada jendela lain yang sedang mengisi, coba lagi ${LEFTOVER_MINUTES} menit lagi: sisanya lalu dibersihkan otomatis.`)
  return true
}

/** What of `prepared` the database does not have yet: the products when there is none, and each page never saved. */
async function missing({ CONTENT_DB }, prepared) {
  const [products, { results }] = await Promise.all([CONTENT_DB.prepare('SELECT COUNT(*) AS n FROM products').first(), CONTENT_DB.prepare('SELECT key FROM pages').all()])
  const saved = new Set(results.map((r) => r.key))
  return { products: Number(products.n) ? [] : prepared.products, pages: prepared.pages.filter((p) => !saved.has(p.key)) }
}

/** Photos an earlier seed uploaded (and finished), by name, so a later one that only adds pages does not store them twice. */
async function storedPhotos({ MEDIA_DB }) {
  const { results } = await MEDIA_DB.prepare('SELECT id, filename FROM media WHERE created_by = ? AND created_at < ? ORDER BY created_at DESC, id')
    .bind(WHO, new Date(Date.now() - LEFTOVER_MINUTES * 60_000).toISOString())
    .all()
  return new Map(results.map((m) => [m.filename, m.id]))
}

/**
 * Write what `prepare` returned and the database does not have yet. Never touches a product or page that is there;
 * refuses a database that has everything.
 *   signal: stops it, cleaning up, as a failure would
 *   settle: ms to wait before asking whether a final write without an answer arrived after all
 */
export async function seed(stores, prepared, { cms, photos, log = () => {}, signal, settle = 0 }) {
  const { CONTENT_DB, MEDIA_DB, MEDIA, ORIGINALS } = stores
  const refuse = async () => {
    throw new Error(`Database sudah berisi (${say(await counts(stores))}), tidak ada yang ditulis.`)
  }
  const before = await counts(stores)
  if (await onlyLeftovers(stores, before)) {
    log(`  membersihkan ${before.media} foto sisa pengisian yang terputus`)
    await deletePhotos(stores)
  }
  const todo = await missing(stores, prepared)
  if (!todo.products.length && !todo.pages.length) await refuse()

  // as text from here on: a photo that is stored already takes the place of the one prepared for it
  const stored = await storedPhotos(stores)
  const again = prepared.photos.filter((p) => stored.has(p.name))
  const json = (doc) => again.reduce((text, p) => text.replaceAll(`"${p.id}"`, `"${stored.get(p.name)}"`), JSON.stringify(doc))
  const products = todo.products.map((p) => ({ ...p, json: json(p) }))
  const pages = todo.pages.map(({ key, doc }) => ({ key, json: json(doc) }))
  const uploads = prepared.photos.filter((p) => [...products, ...pages].some((d) => d.json.includes(`"${p.id}"`)))

  // photos first: content never points at a photo that is not there
  const written = []
  let sent = false
  try {
    let done = 0
    await pool(uploads, 3, signal, async (p) => {
      await storePhoto(stores, p, { photos, who: WHO, starting: (w) => written.push(w) })
      log(`  foto ${++done}/${uploads.length}  ${p.name}`)
    })

    // the uploads take a while: someone may have started in the dashboard meanwhile
    const now = await missing(stores, prepared)
    if (now.products.length !== products.length || now.pages.length !== pages.length) await refuse()
    signal?.throwIfAborted()

    const at = new Date().toISOString()
    // one batch: all of the content appears on the website, or none of it
    sent = true
    await CONTENT_DB.batch([
      ...products.map((p) =>
        CONTENT_DB.prepare(
          "INSERT INTO products (slug, state, title, category, draft, published, dirty, created_by, updated_by, created_at, updated_at, published_at) VALUES (?, 'published', ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)",
        ).bind(p.slug, (p.name.id || p.name.en).trim(), p.category, p.json, p.json, WHO, WHO, at, at, at),
      ),
      // the rows' ids are known only once they are in
      ...(products.length
        ? [
            CONTENT_DB.prepare("INSERT INTO catalogue_order (kind, ids) SELECT 'product', json_group_array(id) FROM (SELECT p.id FROM json_each(?1) AS j JOIN products AS p ON p.slug = j.value ORDER BY j.key) WHERE true ON CONFLICT (kind) DO UPDATE SET ids = excluded.ids").bind(
              JSON.stringify(products.map((p) => p.slug)),
            ),
          ]
        : []),
      ...pages.map((p) => CONTENT_DB.prepare('INSERT INTO pages (key, draft, published, dirty, updated_by, updated_at, published_at) VALUES (?, ?, ?, 0, ?, ?, ?)').bind(p.key, p.json, p.json, WHO, at, at)),
      cms.bumpVersion(stores),
    ])
  } catch (error) {
    // the content may be live although its answer got lost: then its photos must stay
    if (sent) {
      if (settle) await new Promise((done) => setTimeout(done, settle))
      const [proof, live] = products.length
        ? [products[0].json, CONTENT_DB.prepare('SELECT published FROM products WHERE slug = ?').bind(products[0].slug)]
        : [pages[0].json, CONTENT_DB.prepare('SELECT published FROM pages WHERE key = ?').bind(pages[0].key)]
      const row = await live.first().catch((cause) => {
        throw new Error('Koneksi terputus saat menulis konten, dan database tidak bisa dibaca untuk memastikan hasilnya. Tidak ada yang dihapus. Cek dengan --dry-run setelah koneksi kembali.', { cause })
      })
      if (row?.published === proof) return counts(stores)
    }
    // leave the stores as they were, so the seed can simply run again
    const failed = []
    for (const w of written) {
      const files = await Promise.allSettled([MEDIA.delete(w.keys), ORIGINALS.delete(w.originalKey)])
      // the row last: it is what a later run finds leftovers by
      const row = files.every((f) => f.status === 'fulfilled') && (await MEDIA_DB.prepare('DELETE FROM media WHERE id = ?').bind(w.id).run().then(() => true, () => false))
      if (!row) failed.push(w.id)
    }
    if (failed.length) throw new Error(`${error.message}\n${failed.length} foto belum terhapus dari penyimpanan: ${failed.join(', ')}. Jalankan lagi setelah ${LEFTOVER_MINUTES} menit; yang tercatat di database dibersihkan otomatis.`, { cause: error })
    throw error
  }
  return counts(stores)
}
