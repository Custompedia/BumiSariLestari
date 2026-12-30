import assert from 'node:assert/strict'
import { addUser, blankProduct, cleanupMedia, client, makeEnv, pages, setupCache, translation } from './harness.mjs'

/* What makes the dashboard forgiving: translation to English, earlier versions, and what only an admin may change. */

const { builtInPages, completePage, PAGES } = pages
const { pageTextMax, pendingEnglish, productTextMax, withEnglish } = translation
const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))
setupCache()
const env = await makeEnv()
await addUser(env, { username: 'bos', name: 'Admin BSL', role: 'admin', password: 'admin-12345' })
await addUser(env, { username: 'dewi', name: 'Dewi', role: 'editor', password: 'staf-12345' })
const boss = client(env)
const staff = client(env)
await boss.login('bos', 'admin-12345')
await staff.login('dewi', 'staf-12345')
const hit = async (who, method, path, body, status = 200) => {
  const r = await who.request(method, path, body)
  assert.equal(r.status, status, `${method} ${path}: ${JSON.stringify(r.data)}`)
  return r.data
}
const all = (sql, ...v) => env.CONTENT_DB.db.prepare(sql).all(...v)
/** a page as the website ships it, its photos as uploads */
const page = (key) => {
  const d = structuredClone(builtInPages()[key])
  for (const [k, p] of Object.entries(d.photos)) d.photos[k] = { ...p, id: `isi-${k.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` }
  return completePage(key, d)
}
const tx = (id, en = `${id} EN`) => ({ en, id })
const product = (slug, more = {}) => ({ ...blankProduct(), slug, name: tx('Salak', 'Salak'), summary: tx('Manis'), size: tx('3 buah'), storageC: { min: 8, max: 10 }, shelfLifeDays: 7, packing: [{ label: tx('Boks'), netWeightKg: { min: 10, max: null }, grossWeightKg: null, unitsPerBox: { en: '', id: '' } }], ...more })

// --- which texts wait for English -----------------------------------------------------------------------------------
{
  const live = product('salak')
  const paths = (doc, l = live) => pendingEnglish(doc, l, productTextMax).map((p) => p.path.join('.'))
  assert.deepEqual(paths(live), [])
  assert.deepEqual(paths(product('salak', { summary: { en: '', id: 'Manis' } }), null), ['summary'])
  assert.deepEqual(paths({ ...live, summary: { ...live.summary, id: 'Manis sekali' } }), ['summary']) // only Indonesian changed
  assert.deepEqual(paths({ ...live, summary: tx('Manis sekali', 'Very sweet') }), []) // both changed
  assert.deepEqual(paths({ ...live, summary: { en: 'Sweet', id: '' } }), []) // nothing to translate from
  const box = { ...live, packing: [{ ...live.packing[0], label: { en: '', id: 'Karung' } }] }
  assert.deepEqual(paths(box), ['packing.0.label'])
  const [p] = pendingEnglish(box, live, productTextMax)
  assert.equal(p.max, 80)
  assert.equal(withEnglish(box, p, 'Sack').packing[0].label.en, 'Sack')
  assert.equal(box.packing[0].label.en, '', 'the form itself is not touched')
  const typed = { ...box, packing: [{ ...box.packing[0], label: { en: '', id: 'Karung besar' } }] }
  assert.equal(withEnglish(typed, p, 'Sack'), typed, 'typed on meanwhile: the old translation is dropped')
}
{
  const site = structuredClone(builtInPages().site)
  const changed = { ...site, text: { ...site.text, 'nav.about': { ...site.text['nav.about'], id: 'Profil' } } }
  assert.deepEqual(pendingEnglish(changed, site, pageTextMax('site', true)).map((p) => p.path), [['text', 'nav.about']])
  assert.deepEqual(pendingEnglish(changed, site, pageTextMax('site', false)), [])
}
check('English waits when it is empty or only the Indonesian changed; never for what someone may not edit')

// --- the translation ------------------------------------------------------------------------------------------------
const ask = (texts, status) => hit(staff, 'POST', '/api/translate', { texts }, status)
assert.equal((await staff.request('POST', '/api/translate', { texts: [] }, { auth: false })).status, 401)
assert.equal((await ask([{ text: 'Halo', max: 40 }], 503)).error, 'unavailable')
let asked
const say = (reply) => (env.AI = { run: async (model, input) => ((asked = { model, input }), reply) })
await hit(boss, 'POST', '/api/products', { content: product('ubi-madu', { name: tx('Ubi Madu', 'Honey Sweet Potato') }) }, 201)
const chat = (o) => ({ choices: [{ message: { content: typeof o === 'string' ? o : JSON.stringify(o) } }] })
say(chat({ 1: ' Sweet ubi madu. ', 2: 'Way too long for this place', 3: 'Hello, {count} products', 4: 'Hello', 5: 'From ~the~ farm\nto port' }))
const five = [{ text: 'Ubi madu manis.', max: 40 }, { text: 'Pendek', max: 10 }, { text: 'Halo, {count} produk', max: 40 }, { text: 'Halo, {name}', max: 40 }, { text: 'Dari kebun ke pelabuhan', max: 40 }]
assert.deepEqual((await ask(five)).texts, ['Sweet ubi madu.', null, 'Hello, {count} products', null, 'From the farm to port'])
assert.match(asked.input.messages[0].content, /Product names: Ubi Madu = Honey Sweet Potato\./)
assert.deepEqual(JSON.parse(asked.input.messages[1].content)['3'], 'Halo, {count} produk')
say(chat('```json\n{"1":"Hi"}\n```'))
assert.deepEqual((await ask([{ text: 'Halo', max: 40 }])).texts, ['Hi'])
say({ response: { 1: 'Hi' } })
assert.deepEqual((await ask([{ text: 'Halo', max: 40 }])).texts, ['Hi'])
say(chat('Sorry, I cannot do that.'))
assert.deepEqual((await ask([{ text: 'Halo', max: 40 }])).texts, [null])
check('a translation that is too long or lost a {word} is left out; product names follow the catalogue')

const quiet = console.error
console.error = () => {}
env.AI = { run: async () => { throw new Error('4006: you have used up your daily free allocation of 10,000 neurons') } }
assert.equal((await ask([{ text: 'Halo', max: 40 }], 429)).error, 'quota')
env.AI = { run: async () => { throw new Error('3040: Capacity temporarily exceeded') } }
assert.equal((await ask([{ text: 'Halo', max: 40 }], 502)).error, 'busy')
console.error = quiet
assert.equal((await staff.request('POST', '/api/translate', { texts: Array(21).fill({ text: 'a', max: 9 }) })).status, 400)
check('a used-up allocation and a busy service say so in plain words')

// --- earlier versions -----------------------------------------------------------------------------------------------
const { id } = await hit(staff, 'POST', '/api/products', { content: product('salak') }, 201)
const at = `/api/products/${id}`
const publish = async (who, more) => (await hit(who, 'PUT', at, { content: product('salak', more) }), hit(who, 'POST', `${at}/publish`))
const list = async (path = at) => (await hit(staff, 'GET', `${path}/versions`)).items
assert.deepEqual(await list(), [])
await publish(staff, {})
await publish(boss, { price: { min: 2, max: null, incoterm: 'FOB', unit: 'kg' } })
await publish(staff, { price: { min: 200, max: null, incoterm: 'FOB', unit: 'kg' }, summary: tx('Salah') })
await hit(staff, 'POST', `${at}/publish`) // again, unchanged
const items = await list()
assert.deepEqual(items.map((v) => [v.by, v.live, v.changes]), [['Dewi', true, ['Ringkasan', 'Harga']], ['Admin BSL', false, ['Harga']], ['Dewi', false, []]])
const old = (await hit(staff, 'GET', `${at}/versions/${items[1].id}`)).content
assert.deepEqual([old.price.min, old.summary.id], [2, 'Manis'])
assert.equal((await hit(staff, 'GET', at)).draft.price.min, 200, 'looking at a version changes nothing')
const look = await hit(staff, 'POST', `${at}/versions/${items[1].id}/preview`, { lang: 'id' })
assert.match(look.path, /^\/id\/products\/salak\?preview=/)
assert.equal(JSON.parse(all('SELECT content FROM previews WHERE token = ?', look.token)[0].content).price.min, 2)
for (const wrong of [`${at}/versions/999`, `${at}/versions/abc`, `/api/products/1/versions/${items[1].id}`]) assert.equal((await staff.request('GET', wrong)).status, 404)
await hit(staff, 'PUT', at, { content: old })
await hit(staff, 'POST', `${at}/publish`)
assert.deepEqual((await list())[0].changes, ['Ringkasan', 'Harga'])
check('every Publish keeps a version with who, when and what changed; an old one can be looked at and put back')

for (let i = 1; i <= 25; i++) await publish(staff, { shelfLifeDays: i })
assert.equal((await list()).length, 20)
assert.equal((await list())[0].live, true)
check('the newest twenty are kept')

// what was live before versions were kept (the first content on the website)
env.CONTENT_DB.db.prepare("INSERT INTO pages (key, draft, published, dirty, published_at) VALUES ('contact', ?1, ?1, 0, '2026-12-01T00:00:00.000Z')").run(JSON.stringify(page('contact')))
const contact = (await hit(staff, 'GET', '/api/pages/contact')).draft
contact.text['contactPage.title'] = tx('Halo', 'Hello')
await hit(staff, 'PUT', '/api/pages/contact', { content: contact })
for (const { id: photo } of Object.values(contact.photos)) env.MEDIA_DB.db.prepare("INSERT INTO media (id, filename, w, h, color, sizes, bytes, original_bytes, original_key) VALUES (?, 'a.jpg', 9, 9, '#fff', '[]', 1, 1, 'x')").run(photo)
await hit(staff, 'POST', '/api/pages/contact/publish')
const before = await list('/api/pages/contact')
assert.deepEqual(before.map((v) => [v.by, v.live, v.changes]), [['Dewi', true, [PAGES.contact.sections[0].title]], [null, false, []]])
assert.equal(before[1].at, '2026-12-01T00:00:00.000Z')
assert.deepEqual((await hit(staff, 'GET', `/api/pages/contact/versions/${before[1].id}`)).content, page('contact'))
check('the first Publish also keeps what was live until then')

// a photo only an old version uses stays through the weekly cleanup, but may be deleted by hand
const long = '2020-01-01T00:00:00.000Z'
const addPhoto = env.MEDIA_DB.db.prepare("INSERT INTO media (id, filename, w, h, color, sizes, bytes, original_bytes, original_key, created_at, unused_since) VALUES (?, 'a.jpg', 9, 9, '#fff', '[]', 1, 1, 'x', ?, ?)")
addPhoto.run('foto-lama', long, long)
addPhoto.run('foto-nganggur', long, long)
env.CONTENT_DB.db.prepare("INSERT INTO versions (kind, ref, content, at) VALUES ('product', ?, ?, ?)").run(String(id), JSON.stringify({ photo: { id: 'foto-lama' } }), long)
await cleanupMedia(env)
const photos = env.MEDIA_DB.db.prepare("SELECT id FROM media WHERE id LIKE 'foto-%'").all().map((m) => m.id)
assert.deepEqual(photos, ['foto-lama'])
await hit(staff, 'DELETE', '/api/media/foto-lama')
check('photos of earlier versions survive the weekly cleanup')

// --- what only an admin may do --------------------------------------------------------------------------------------
await hit(staff, 'POST', `${at}/trash`)
assert.equal((await hit(staff, 'DELETE', at, undefined, 403)).error, 'forbidden')
assert.ok(all("SELECT 1 FROM versions WHERE kind = 'product' AND ref = ?", String(id)).length)
await hit(boss, 'DELETE', at)
assert.equal(all("SELECT 1 FROM versions WHERE kind = 'product' AND ref = ?", String(id)).length, 0)
check('only an admin deletes a product for good, and its versions go with it')

await hit(boss, 'PUT', '/api/pages/site', { content: page('site') })
const form = (await hit(staff, 'GET', '/api/pages/site')).draft
form.text['nav.about'] = tx('Diretas')
form.lines['contact.whatsapp'] = '0812 3456 7890'
const saved = (await hit(staff, 'PUT', '/api/pages/site', { content: form })).draft
assert.deepEqual(saved.text['nav.about'], page('site').text['nav.about'])
assert.equal(saved.lines['contact.whatsapp'], '6281234567890')
await hit(staff, 'PUT', '/api/pages/home', { content: { ...page('home'), text: { ...page('home').text, 'meta.title': tx('x') } } })
assert.deepEqual((await hit(staff, 'GET', '/api/pages/home')).draft.text['meta.title'], { en: '', id: '' })
form.text['nav.about'] = tx('Profil')
assert.equal((await hit(boss, 'PUT', '/api/pages/site', { content: form })).draft.text['nav.about'].id, 'Profil')
check('menu, buttons, footer and Google texts change only when an admin saves them')

console.log(`\n${checks.length} checks passed`)
