import assert from 'node:assert/strict'
import { addUser, client, fullProduct, makeEnv, setupCache, site } from './harness.mjs'

/* What the website reads (src/shared/cms/read.ts) after what the dashboard does, on SQLite. */

const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))
const quiet = async (fn) => {
  const { error } = console
  const said = []
  console.error = (...a) => said.push(a.join(' '))
  try {
    return [await fn(), said]
  } finally {
    console.error = error
  }
}

const entries = setupCache()
const cache = globalThis.caches.default
const env = await makeEnv()
await addUser(env, { username: 'admin', password: 'admin-12345' })
const web = client(env)
await web.login('admin', 'admin-12345')
const hit = async (method, path, body) => {
  const r = await web.request(method, path, body)
  assert.ok(r.status < 300, `${method} ${path}: ${JSON.stringify(r.data)}`)
  return r.data
}
const read = () => site.readSnapshot(env, { cache })
const slugs = async () => (await read()).products?.map((p) => p.slug) ?? null
const add = async (slug, extra) => (await hit('POST', '/api/products', { content: fullProduct(slug, extra) })).id
const bump = () => env.CONTENT_DB.db.prepare("UPDATE meta SET value = value || 'x'").run()

// --- before the CMS has anything ------------------------------------------------------------------------------------
const [none, said] = await quiet(() => site.readSnapshot(null))
assert.deepEqual(none, { products: null, pages: {}, media: {} })
assert.match(said[0], /bindings are missing/)
assert.equal(await slugs(), null)
check('without a database, or with an empty one, the website keeps the list that ships with it')

// --- live content ---------------------------------------------------------------------------------------------------
const media = (id, sizes = '[640,1080,1200]') => env.MEDIA_DB.db.prepare("INSERT INTO media (id, filename, w, h, color, sizes) VALUES (?, ?, 1200, 800, '#a1b2c3', ?)").run(id, id, sizes)
media('salak-aaaaaa')
media('unused-bbbbbb')
const a = await add('salak', { photo: { id: 'salak-aaaaaa', focus: { x: 20, y: 50 } } })
const b = await add('ubi', { category: 'tubers' })
bump()
assert.deepEqual(await slugs(), [], 'drafts are not on the website')
await hit('POST', `/api/products/${a}/publish`)
await hit('POST', `/api/products/${b}/publish`)
const first = await read()
assert.deepEqual(first.products.map((p) => p.slug), ['salak', 'ubi'])
assert.deepEqual(first.media, { 'salak-aaaaaa': { w: 1200, h: 800, c: '#a1b2c3', s: [640, 1080, 1200] } })
check('published products appear with the photos they use, drafts do not')

await hit('PUT', '/api/products/order', { ids: [b, a] })
assert.deepEqual(await slugs(), ['ubi', 'salak'])
const c = await add('melon')
await hit('POST', `/api/products/${c}/publish`)
assert.deepEqual(await slugs(), ['ubi', 'salak', 'melon'])
check('the order of the dashboard is the order of the website; a new product comes last')

await hit('PUT', `/api/products/${a}`, { content: fullProduct('salak', { summary: { en: 'New', id: 'Baru' } }) })
assert.equal((await read()).products[1].summary.en, 'Summary')
await hit('POST', `/api/products/${a}/publish`)
assert.equal((await read()).products[1].summary.en, 'New')
await hit('POST', `/api/products/${c}/takedown`)
await hit('POST', `/api/products/${b}/trash`)
assert.deepEqual(await slugs(), ['salak'])
await hit('POST', `/api/products/${a}/takedown`)
assert.deepEqual(await slugs(), [], 'an empty list is not the same as a CMS that was never filled')
await hit('POST', `/api/products/${a}/publish`)
check('edits show after Publish, take-down and Trash remove at once')

// --- one read per version -------------------------------------------------------------------------------------------
await read()
const prepare = env.CONTENT_DB.prepare.bind(env.CONTENT_DB)
const asked = []
env.CONTENT_DB.prepare = (sql) => (asked.push(sql), prepare(sql))
await read()
await read()
assert.equal(asked.length, 2)
assert.ok(asked.every((sql) => /FROM meta/.test(sql)))
env.CONTENT_DB.prepare = prepare
assert.ok([...entries.keys()].some((k) => k.includes('live?format=')) && [...entries.keys()].some((k) => k.includes('last?format=')))
check('a visit without changes reads only the version')

// --- damaged and older rows -----------------------------------------------------------------------------------------
env.CONTENT_DB.db.prepare("INSERT INTO products (slug, state, title, category, draft, published) VALUES ('rusak', 'published', 'x', 'fruits', '{}', '{not json'), ('lama', 'published', 'x', 'fruits', '{}', ?)").run(JSON.stringify({ slug: 'lama', name: { en: 'Old', id: 'Lama' }, packing: [{ label: { en: 'Box', id: 'Boks' } }] }))
bump()
const [mixed, complaints] = await quiet(read)
assert.deepEqual(mixed.products.map((p) => p.slug), ['salak', 'lama'])
assert.match(complaints[0], /product rusak is not usable/)
const old = mixed.products[1]
assert.deepEqual([old.packing[0].netWeightKg, old.packing[0].grossWeightKg, old.shelfLifeDays, old.harvestMonths, old.photo.id, old.price.min], [{ min: null, max: null }, null, null, [], '', null])
check('one damaged row is skipped, an older one is completed')
env.CONTENT_DB.db.exec("DELETE FROM products WHERE slug IN ('rusak', 'lama')")
bump()

// more photos than one D1 statement can ask for
const many = Array.from({ length: 200 }, (_, i) => `foto-${String(i).padStart(6, '0')}`)
many.forEach((id) => media(id))
assert.equal(Object.keys(await site.readMedia(env.MEDIA_DB, many)).length, 200)
check('photos are read in parts of what D1 allows per statement')

// --- preview --------------------------------------------------------------------------------------------------------
await hit('PUT', `/api/products/${a}`, { content: fullProduct('salak', { name: { en: 'Draft name', id: 'Nama draft' }, cutout: { id: 'unused-bbbbbb' } }) })
const { token } = await hit('POST', `/api/products/${a}/preview`, { lang: 'id' })
const now = await read()
const draft = await site.readPreviewSnapshot(env, token, now)
assert.deepEqual([draft.kind, draft.ref, draft.snapshot.products[0].name.en, !!draft.snapshot.media['unused-bbbbbb']], ['product', 'salak', 'Draft name', true])
assert.notEqual((await read()).products[0].name.en, 'Draft name')
const fresh = await add('baru')
const newOne = await hit('POST', `/api/products/${fresh}/preview`, { lang: 'id' })
assert.deepEqual((await site.readPreviewSnapshot(env, newOne.token, now)).snapshot.products.map((p) => p.slug), ['salak', 'baru'])
assert.equal(await site.readPreviewSnapshot(env, 'x'.repeat(30), now), null)
assert.equal(await site.readPreviewSnapshot(env, "' OR 1=1 --", now), null)
check('a preview lays one draft over the live content, only for the one with the link')

// --- trouble with the database --------------------------------------------------------------------------------------
env.CONTENT_DB.prepare = () => { throw new Error('D1 is down') }
const [during, log] = await quiet(read)
assert.deepEqual(during.products.map((p) => p.slug), ['salak'])
assert.match(log[0], /showing the last content read/)
let tries = 0
env.CONTENT_DB.prepare = () => { tries++; throw new Error('D1 is down') }
await quiet(read)
assert.equal(tries, 0, 'the database is left alone for a moment after a failure')
check('while the database does not answer the website shows the last content')

console.log(`\n${checks.length} checks passed`)
