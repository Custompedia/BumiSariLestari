import assert from 'node:assert/strict'
import { addUser, blankProduct, client, fullProduct, imageForm, makeEnv, productIssues, setupCache } from './harness.mjs'

/* The life of a product in the dashboard: save, check, publish, take down, Trash, order and preview. */

setupCache()
const env = await makeEnv()
const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))
await addUser(env, { username: 'editor', name: 'Editor BSL', role: 'editor', password: 'editor-12345' })
const web = client(env)
await web.login('editor', 'editor-12345')
const hit = async (method, path, body, status = 200) => {
  const r = await web.request(method, path, body)
  assert.equal(r.status, status, `${method} ${path}: ${JSON.stringify(r.data)}`)
  return r.data
}
const version = () => env.CONTENT_DB.db.prepare("SELECT value FROM meta WHERE key = 'version'").get().value
const row = (id) => env.CONTENT_DB.db.prepare('SELECT * FROM products WHERE id = ?').get(id)
const add = async (content) => (await hit('POST', '/api/products', { content }, 201)).id

for (const [method, path] of [['GET', '/api/products'], ['POST', '/api/products'], ['GET', '/api/products/order'], ['PUT', '/api/products/1'], ['POST', '/api/products/1/publish'], ['DELETE', '/api/products/1']])
  assert.equal((await web.request(method, path, method === 'GET' ? undefined : {}, { auth: false })).status, 401, `${method} ${path}`)
check('nothing about products answers without a session')

// --- drafts ---------------------------------------------------------------------------------------------------------
const start = version()
const id = await add({ ...blankProduct(), slug: 'salak' })
assert.equal(row(id).title, 'Tanpa nama')
assert.equal(row(id).state, 'draft')
assert.equal(version(), start, 'a draft does not touch the website')
check('an unfinished draft can be saved')

assert.equal((await web.request('POST', '/api/products', { content: { ...blankProduct(), slug: '' } })).data.message, 'Alamat halaman masih kosong: isi namanya dulu.')
for (const wrong of [{ slug: 'Salak Pondoh' }, { category: 'herbs' }, { priority: 3 }, { shelfLifeDays: 'seminggu' }, { harvestMonths: [13] }, { harvestMonths: [1, 1] }, { photo: { id: '/img/x.jpg', focus: { x: 50, y: 50 } } }, { storageC: { min: 900, max: null } }])
  assert.equal((await web.request('POST', '/api/products', { content: { ...fullProduct('lain'), ...wrong } })).status, 400, JSON.stringify(wrong))
assert.equal((await web.request('POST', '/api/products')).status, 400)
check('content of the wrong shape is refused')

const dup = await web.request('POST', '/api/products', { content: fullProduct('salak') })
assert.deepEqual([dup.status, dup.data.error], [409, 'taken'])
check('two products cannot share an address')

// --- the checklist --------------------------------------------------------------------------------------------------
const refused = await web.request('POST', `/api/products/${id}/publish`)
assert.equal(refused.status, 400)
assert.equal(refused.data.error, 'incomplete')
assert.deepEqual(refused.data.issues, productIssues(JSON.parse(row(id).draft)))
assert.deepEqual(refused.data.issues.map((i) => i.field), ['name', 'summary', 'size', 'packing.0.label', 'packing.0.netWeightKg'])
assert.match(refused.data.message, /^Lengkapi dulu: Nama produk: ID & EN belum diisi/)
check('an incomplete product does not go live, and the answer lists what is missing')

const fields = (extra) => productIssues(fullProduct('x', extra)).map((i) => i.field)
assert.deepEqual(fields({}), [])
assert.deepEqual(fields({ featured: true }), ['photo'])
assert.deepEqual(fields({ name: { en: 'Salak', id: ' ' } }), ['name'])
assert.deepEqual(fields({ storageNote: { en: 'cold', id: '' } }), ['storageNote'])
assert.deepEqual(fields({ storageC: { min: 10, max: 8 } }), ['storageC'])
assert.deepEqual(fields({ packing: [] }), ['packing'])
assert.deepEqual(fields({ shelfLifeDays: null }), ['shelfLifeDays'])
const box = fullProduct('x').packing[0]
assert.deepEqual(fields({ packing: [{ ...box, grossWeightKg: 9 }] }), ['packing.0.grossWeightKg'])
assert.deepEqual(fields({ packing: [{ ...box, netWeightKg: { min: 9, max: 10 }, grossWeightKg: 10.5 }] }), [])
assert.deepEqual(fields({ price: { min: null, max: 2, incoterm: 'FOB', unit: 'kg' } }), ['price'])
assert.deepEqual(fields({ price: { min: 3, max: 2, incoterm: 'FOB', unit: 'kg' } }), ['price'])
check('the checklist knows ranges, weights, prices and texts in one language only')

// --- publish --------------------------------------------------------------------------------------------------------
const salak = fullProduct('salak')
assert.equal((await hit('PUT', `/api/products/${id}`, { content: salak })).dirty, true)
const { published_at } = await hit('POST', `/api/products/${id}/publish`)
assert.deepEqual([row(id).state, row(id).dirty, row(id).published, row(id).title], ['published', 0, JSON.stringify(salak), 'salak ID'])
const live = version()
assert.notEqual(live, start)
check('publish copies the draft and tells the website that something changed')

const edited = { ...salak, summary: { en: 'New', id: 'Baru' } }
assert.equal((await hit('PUT', `/api/products/${id}`, { content: edited })).dirty, true)
assert.equal(row(id).published, JSON.stringify(salak))
assert.equal(version(), live)
assert.equal((await hit('GET', '/api/storage')).products.changed, 1)
assert.equal((await hit('PUT', `/api/products/${id}`, { content: salak })).dirty, false)
check('editing something live changes nothing on the website until it is published again')

assert.equal((await web.request('PUT', `/api/products/${id}`, { content: { ...salak, slug: 'salak-pondoh' } })).data.error, 'slug_locked')
assert.equal((await hit('POST', `/api/products/${id}/publish`)).published_at, published_at)
check('the address is fixed after the first publish, and "tayang sejak" keeps its date')

// --- photos ---------------------------------------------------------------------------------------------------------
const photo = (await hit('POST', '/api/media', imageForm('salak.jpg'), 201)).id
const withPhoto = await add(fullProduct('ubi', { category: 'tubers', featured: true, unconfirmed: true, cutout: { id: photo } }))
env.MEDIA_DB.db.prepare('DELETE FROM media WHERE id = ?').run(photo)
const gone = await web.request('POST', `/api/products/${withPhoto}/publish`)
assert.deepEqual(gone.data.issues.map((i) => [i.field, i.text]), [['photo', undefined], ['cutout', 'Foto tanpa latar sudah dihapus dari Media, pilih lagi']])
const listed = (await hit('GET', '/api/products')).items.find((i) => i.id === withPhoto)
assert.deepEqual([listed.category, listed.poster, listed.cutout, listed.featured, listed.priority, listed.unconfirmed, listed.ever_published], ['tubers', '', photo, 1, 2, 1, 0])
check('a photo that is gone stops publish; the list carries what its rows show')

// --- order ----------------------------------------------------------------------------------------------------------
assert.deepEqual((await hit('GET', '/api/products/order')).ids, [])
const beforeOrder = version()
await hit('PUT', '/api/products/order', { ids: [withPhoto, id] })
assert.deepEqual((await hit('GET', '/api/products/order')).ids, [withPhoto, id])
assert.notEqual(version(), beforeOrder)
assert.equal((await web.request('PUT', '/api/products/order', { ids: [1, 1] })).status, 400)
check('the order is saved and live at once')

// --- preview --------------------------------------------------------------------------------------------------------
const p = await hit('POST', `/api/products/${withPhoto}/preview`, { lang: 'en' })
assert.match(p.path, /^\/en\/products\/ubi\?preview=[\w-]{20,}$/)
const open = await web.request('GET', `/api/public/preview/${p.token}`, undefined, { auth: false })
assert.deepEqual([open.status, open.data.kind, open.data.ref, open.data.content.name.en], [200, 'product', 'ubi', 'ubi'])
env.CONTENT_DB.db.prepare("UPDATE previews SET expires_at = '2020-01-01T00:00:00.000Z'").run()
assert.equal((await web.request('GET', `/api/public/preview/${p.token}`, undefined, { auth: false })).status, 404)
check('a preview link shows the draft for an hour')

// --- take down, Trash -----------------------------------------------------------------------------------------------
assert.equal((await web.request('POST', `/api/products/${withPhoto}/takedown`)).data.error, 'not_live')
const beforeDown = version()
assert.equal((await hit('POST', `/api/products/${id}/takedown`)).state, 'taken_down')
assert.notEqual(version(), beforeDown)
await hit('POST', `/api/products/${id}/publish`)
const beforeTrash = version()
assert.equal((await web.request('DELETE', `/api/products/${id}`)).data.error, 'not_trashed')
await hit('POST', `/api/products/${id}/trash`)
assert.notEqual(version(), beforeTrash)
assert.equal((await web.request('PUT', `/api/products/${id}`, { content: salak })).data.error, 'trashed')
assert.equal((await web.request('POST', `/api/products/${id}/publish`)).data.error, 'trashed')
assert.equal((await hit('POST', `/api/products/${id}/restore`)).state, 'taken_down')
await hit('POST', `/api/products/${id}/trash`)
await hit('DELETE', `/api/products/${id}`)
for (const wrong of [id, 'abc', '-1', '1.5']) assert.equal((await web.request('GET', `/api/products/${wrong}`)).status, 404)
check('take down, Trash, restore and delete for good; only from Trash')

// two people at once: the state changes between reading the row and writing it
const racing = await add(fullProduct('balapan'))
const prepare = env.CONTENT_DB.prepare.bind(env.CONTENT_DB)
env.CONTENT_DB.prepare = (sql) => {
  if (/SET state = 'published'/.test(sql)) {
    env.CONTENT_DB.prepare = prepare
    env.CONTENT_DB.db.prepare("UPDATE products SET state = 'trashed' WHERE id = ?").run(racing)
  }
  return prepare(sql)
}
assert.equal((await web.request('POST', `/api/products/${racing}/publish`)).data.error, 'changed')
assert.equal(row(racing).published, null)
check('publishing something another person just moved to Trash is refused')

console.log(`\n${checks.length} checks passed`)
