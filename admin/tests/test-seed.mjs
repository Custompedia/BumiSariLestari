import assert from 'node:assert/strict'
import { loadCms } from '../scripts/lib/bundle.mjs'
import { publicPhotos } from '../scripts/lib/photos.mjs'
import { counts, fileName, newPhotoId, prepare, reset, seed } from '../scripts/lib/seed-core.mjs'
import { addUser, client, makeEnv, MEDIA_WIDTHS, setupCache } from './harness.mjs'

/* The seed (scripts/seed.mjs) on in-memory databases and buckets: never .wrangler, never Cloudflare. */

const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))
const cms = await loadCms()
const pages = cms.builtInPages()
const pagePhotos = Object.values(pages).flatMap((p) => Object.values(p.photos).map((x) => x.id))
const paths = new Set([...cms.PRODUCTS.flatMap((p) => [p.image, p.cutout, p.wide?.src]).filter(Boolean), ...pagePhotos])
const FULL = { products: cms.PRODUCTS.length, pages: cms.PAGE_KEYS.length, media: paths.size }
const EMPTY = { products: 0, pages: 0, media: 0 }
assert.deepEqual([FULL.products, FULL.pages], [25, 7])
assert.equal(new Set([...paths].map(fileName)).size, paths.size, 'two photos share a name')

/** Photos without files or resizing: the path is the content. */
const stub = {
  read: async (path) => new TextEncoder().encode(path),
  resize: async (bytes) => ({ w: 1200, h: 1500, color: '#a1b2c3', variants: [640, 1080, 1200].map((w) => ({ w, bytes })) }),
}
const options = { cms, photos: stub }
const all = (db, sql) => db.db.prepare(sql).all()
const files = (e) => e.MEDIA.objects.size + e.ORIGINALS.objects.size

// --- a first run ----------------------------------------------------------------------------------------------------
setupCache()
const env = await makeEnv()
await addUser(env, { username: 'bsl', password: 'rahasia-123' })
const version = () => all(env.CONTENT_DB, "SELECT value FROM meta WHERE key = 'version'")[0].value
const firstVersion = version()
const prepared = await prepare(cms, stub)
assert.deepEqual(await seed(env, prepared, options), FULL)
assert.notEqual(version(), firstVersion)
for (const r of all(env.CONTENT_DB, 'SELECT * FROM products')) {
  const doc = JSON.parse(r.draft)
  assert.equal(r.published, r.draft)
  assert.deepEqual([r.state, r.dirty, r.slug, r.title, r.category, r.created_by, r.trashed_at], ['published', 0, doc.slug, doc.name.id, doc.category, 'seed', null])
  assert.deepEqual(cms.checklist.productIssues(doc), [])
}
for (const r of all(env.CONTENT_DB, 'SELECT * FROM pages')) {
  assert.deepEqual([r.published, r.dirty, r.updated_by], [r.draft, 0, 'seed'])
  assert.deepEqual(cms.pageIssues(r.key, JSON.parse(r.draft)), [])
}
check('an empty database gets every product and page, live and complete, and a new version')

const media = all(env.MEDIA_DB, 'SELECT * FROM media')
const used = cms.photoIds(all(env.CONTENT_DB, 'SELECT published FROM products UNION ALL SELECT published FROM pages').map((r) => JSON.parse(r.published)))
assert.deepEqual([...used].sort(), media.map((m) => m.id).sort())
for (const m of media) {
  for (const w of JSON.parse(m.sizes)) assert.equal(env.MEDIA.objects.get(`media/${m.id}-${w}.webp`).options.httpMetadata.contentType, 'image/webp')
  assert.ok(env.ORIGINALS.objects.has(m.original_key))
}
assert.equal(files(env), media.length * 4)
check('every photo has its row, sizes and original, and none is left over')

// the website reads back what it showed before, apart from where the photos live
const pathOf = new Map(prepared.photos.map((p) => [p.id, p.path]))
const snapshot = await cms.readSnapshot(env)
const back = JSON.parse(JSON.stringify(snapshot.products), (_, v) => pathOf.get(v) ?? v).map((p) => cms.fromContent(p, {}))
assert.deepEqual(JSON.parse(JSON.stringify(back)), JSON.parse(JSON.stringify(cms.PRODUCTS)))
assert.deepEqual(JSON.parse(JSON.stringify(snapshot.pages), (_, v) => pathOf.get(v) ?? v), JSON.parse(JSON.stringify(pages)))
assert.equal(Object.keys(snapshot.media).length, media.length)
check('the website reads the same products, in the same order, and the same pages as it ships with')

// --- through the dashboard ------------------------------------------------------------------------------------------
const web = client(env)
assert.equal((await web.login('bsl', 'rahasia-123')).status, 200)
for (const { id } of all(env.CONTENT_DB, 'SELECT id FROM products')) {
  const { draft } = (await web.request('GET', `/api/products/${id}`)).data
  const saved = await web.request('PUT', `/api/products/${id}`, { content: draft })
  assert.deepEqual([saved.status, saved.data.dirty], [200, false])
  assert.equal((await web.request('POST', `/api/products/${id}/publish`)).status, 200)
}
for (const key of cms.PAGE_KEYS) {
  const { draft } = (await web.request('GET', `/api/pages/${key}`)).data
  const saved = await web.request('PUT', `/api/pages/${key}`, { content: draft })
  assert.deepEqual([saved.status, saved.data.dirty], [200, false], key)
  assert.equal((await web.request('POST', `/api/pages/${key}/publish`)).status, 200)
}
check('in the dashboard a seeded product or page saves without becoming changed, and publishes')

// --- running again --------------------------------------------------------------------------------------------------
const before = version()
await assert.rejects(seed(env, prepared, options), /Database sudah berisi \(25 produk, 7 halaman, \d+ foto\)/)
assert.equal(version(), before)
await reset(env, { cms })
assert.deepEqual([await counts(env), files(env), all(env.AUTH_DB, 'SELECT username FROM users')[0].username], [EMPTY, 0, 'bsl'])
assert.deepEqual(await seed(env, prepared, options), FULL)
check('a filled database is refused; reset empties content and photos but keeps the accounts')

// --- a database with products only: what stage 1 filled ---------------------------------------------------------------
env.CONTENT_DB.db.exec("DELETE FROM pages WHERE key != 'home'")
env.CONTENT_DB.db.exec(`UPDATE pages SET draft = json_set(draft, '$.text."home.land.title".id', 'Milik editor')`)
env.MEDIA_DB.db.exec("UPDATE media SET created_at = '2020-01-01T00:00:00.000Z'")
const mine = () => [all(env.CONTENT_DB, "SELECT * FROM pages WHERE key = 'home'"), all(env.CONTENT_DB, 'SELECT * FROM products'), all(env.MEDIA_DB, 'SELECT id FROM media')]
const kept = mine()
assert.deepEqual(await seed(env, await prepare(cms, stub), options), FULL)
assert.deepEqual(mine(), kept)
const ids = new Set(all(env.MEDIA_DB, 'SELECT id FROM media').map((m) => m.id))
for (const id of cms.photoIds(all(env.CONTENT_DB, 'SELECT published FROM pages').map((r) => JSON.parse(r.published)))) assert.ok(ids.has(id), id)
check('missing pages are added beside what is there, with the photos that are stored already')

// --- when something goes wrong --------------------------------------------------------------------------------------
const half = await makeEnv()
let n = 0
const flaky = { ...stub, resize: async (bytes) => { if (++n === 10) throw new Error('disk penuh'); return stub.resize(bytes) } }
await assert.rejects(seed(half, await prepare(cms, stub), { cms, photos: flaky }), /disk penuh/)
assert.deepEqual([await counts(half), files(half)], [EMPTY, 0])
const lost = await makeEnv()
const { batch } = Object.getPrototypeOf(lost.CONTENT_DB)
lost.CONTENT_DB.batch = async function (s) { await batch.call(this, s); throw new Error('koneksi putus') }
assert.deepEqual(await seed(lost, await prepare(cms, stub), options), FULL)
const stop = new AbortController()
const stopped = await makeEnv()
await assert.rejects(seed(stopped, await prepare(cms, stub), { ...options, signal: stop.signal, log: () => stop.abort(new Error('Dihentikan.')) }), /Dihentikan/)
assert.deepEqual([await counts(stopped), files(stopped)], [EMPTY, 0])
check('a failure or Ctrl+C leaves nothing behind; a lost answer after the write is recognised as done')

const torn = await makeEnv()
const leftover = (at) => torn.MEDIA_DB.db.prepare("INSERT INTO media (id, filename, w, h, color, sizes, created_by, created_at) VALUES ('sisa-1', 'a.webp', 1, 1, '#000000', '[1]', 'seed', ?)").run(at)
leftover(new Date().toISOString())
await assert.rejects(seed(torn, await prepare(cms, stub), options), /baru saja berjalan/)
torn.MEDIA_DB.db.exec('DELETE FROM media')
leftover('2020-01-01T00:00:00.000Z')
assert.deepEqual(await seed(torn, await prepare(cms, stub), options), FULL)
check('photos of a run that broke off are cleaned up, unless it may still be running')

const lostPages = await makeEnv()
await seed(lostPages, await prepare(cms, stub), options)
lostPages.CONTENT_DB.db.exec('DELETE FROM pages')
lostPages.CONTENT_DB.batch = lost.CONTENT_DB.batch
assert.equal((await seed(lostPages, await prepare(cms, stub), options)).pages, 7)
check('a lost answer is recognised as well when only pages were written')

const wrong = { ...cms, PRODUCTS: [{ ...cms.PRODUCTS[0], name: { en: '', id: '' } }] }
await assert.rejects(prepare(wrong, stub), /Produk rock-melon: Nama produk: ID & EN belum diisi/)
const pageless = { ...cms, builtInPages: () => ({ ...cms.builtInPages(), certificates: { ...pages.certificates, certificates: [{ name: { en: 'ISO', id: '' }, file: { file: '', name: '' }, unconfirmed: true }] } }) }
await assert.rejects(prepare(pageless, stub), /Halaman Sertifikat: Sertifikat 1: Nama: ID belum diisi/)
check('nothing is written when a product or page would not pass Publish')

// --- the real files -------------------------------------------------------------------------------------------------
assert.equal(fileName('/img/cutouts/products/salak.png'), 'salak-tanpa-latar.png')
assert.match(newPhotoId('Salak Pondoh.png'), /^salak-pondoh-[0-9a-f]{8}$/)
const cut = await publicPhotos.resize(await publicPhotos.read('/img/cutouts/products/salak.webp'))
assert.ok(cut.variants.every((v) => v.w === cut.w || MEDIA_WIDTHS.includes(v.w)))
assert.match(cut.color, /^#[0-9a-f]{6}$/)
// a photo wider than the largest size gets every size, a smaller one stops at its own width
const wide = await publicPhotos.resize(await publicPhotos.read('/img/home/hero.jpg'))
assert.deepEqual(wide.variants.map((v) => v.w), MEDIA_WIDTHS)
const small = await publicPhotos.resize(await publicPhotos.read('/img/harvest/salak.jpg'))
assert.deepEqual(small.variants.map((v) => v.w), [...MEDIA_WIDTHS.filter((w) => w < small.w), small.w])
await Promise.all([...paths].map((p) => publicPhotos.read(p)))
check('every photo file is there and gets the sizes the dashboard makes')

console.log(`\n${checks.length} checks passed`)
