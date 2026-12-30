import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { SHOTS } from '../../scripts/section-shots.config.mjs'
import { addUser, client, imageForm, makeEnv, pages, pdfForm, setupCache, site } from './harness.mjs'

/* The pages, the certificates and the contact details: save, check, publish, preview, and what the website reads. */

const { PAGE_KEYS, PAGES, builtInPages, blankPage, cleanLine, completePage, pageIssues } = pages
const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))
setupCache()
const cache = globalThis.caches.default
const env = await makeEnv()
await addUser(env, { username: 'editor', name: 'Editor BSL', role: 'admin', password: 'editor-12345' })
const web = client(env)
await web.login('editor', 'editor-12345')
const hit = async (method, path, body, status = 200) => {
  const r = await web.request(method, path, body)
  assert.equal(r.status, status, `${method} ${path}: ${JSON.stringify(r.data)}`)
  return r.data
}
const version = () => env.CONTENT_DB.db.prepare("SELECT value FROM meta WHERE key = 'version'").get().value
const row = (key) => env.CONTENT_DB.db.prepare('SELECT * FROM pages WHERE key = ?').get(key)
const read = () => site.readSnapshot(env, { cache })

for (const [method, path] of [['GET', '/api/pages'], ['GET', '/api/pages/home'], ['PUT', '/api/pages/home'], ['POST', '/api/pages/home/publish'], ['POST', '/api/pages/home/preview']])
  assert.equal((await web.request(method, path, method === 'GET' ? undefined : {}, { auth: false })).status, 401, `${method} ${path}`)
assert.equal((await web.request('GET', '/api/pages/toString')).status, 404)
assert.equal((await web.request('PUT', '/api/pages/lain', { content: {} })).status, 404)
check('nothing about pages answers without a session, or for a page that does not exist')

/** What ships with the site, with one library photo everywhere. */
const photo = (await hit('POST', '/api/media', imageForm('lahan.jpg'), 201)).id
const content = (key) => {
  const doc = structuredClone(builtInPages()[key])
  for (const p of Object.values(doc.photos)) p.id = photo
  return doc
}

// --- drafts ---------------------------------------------------------------------------------------------------------
const start = version()
for (const key of PAGE_KEYS) {
  const got = await hit('GET', `/api/pages/${key}`)
  assert.deepEqual([got.saved, got.published, got.dirty, got.draft], [false, false, false, blankPage(key)])
  assert.equal((await web.request('POST', `/api/pages/${key}/publish`)).data.error, 'not_saved')
  await hit('PUT', `/api/pages/${key}`, { content: blankPage(key) })
}
assert.equal(version(), start, 'a draft does not touch the website')
assert.deepEqual((await read()).pages, {})
assert.equal((await hit('GET', '/api/pages')).items.length, PAGE_KEYS.length)
check('a page never saved is an empty form; an unfinished one can be saved and stays off the website')

const wrong = (key, change) => web.request('PUT', `/api/pages/${key}`, { content: { ...content(key), ...change } })
const site_ = content('site')
for (const [key, change] of [
  ['home', { text: {} }],
  ['home', { photos: { ...content('home').photos, 'home.hero': { id: '/img/x.jpg', focus: { x: 50, y: 50 } } } }],
  ['home', { photos: { ...content('home').photos, 'home.hero': { id: photo, focus: { x: 500, y: 50 } } } }],
  ['home', { markets: [{ code: 'SG', status: 'active', side: 'left' }] }],
  ['about', { flags: { ...content('about').flags, 'founded.unconfirmed': 'ya' } }],
  ['about', { markets: [{ code: 'SG', status: 'maybe', side: 'left' }] }],
  ['certificates', { certificates: Array(13).fill(content('certificates').certificates[0]) }],
  ['site', { files: { catalogue: { file: '../x', name: '' } } }],
])
  assert.equal((await wrong(key, change)).status, 400, JSON.stringify(change).slice(0, 80))
assert.equal((await web.request('PUT', '/api/pages/home')).status, 400)
const long = await wrong('home', { text: { ...content('home').text, 'home.land.title': { en: 'x', id: 'x'.repeat(121) } } })
assert.equal(long.data.message, 'Layar pembuka: Judul (ID) terlalu panjang, paling banyak 120 karakter.')
check('content of the wrong shape is refused, and a text that is too long names its field')

// --- what Publish asks for --------------------------------------------------------------------------------------------
const need = async (key, doc, first) => {
  await hit('PUT', `/api/pages/${key}`, { content: doc })
  const r = await web.request('POST', `/api/pages/${key}/publish`)
  assert.deepEqual([r.status, r.data.error, r.data.issues[0]], [400, 'incomplete', { langs: [], ...first }])
}
const with_ = (key, change) => Object.assign(content(key), change(content(key)))
await need('home', with_('home', (d) => ({ text: { ...d.text, 'home.land.title': { en: 'Fresh', id: ' ' } } })), { field: 'text.home.land.title', label: 'Layar pembuka: Judul', langs: ['id'] })
await need('home', with_('home', (d) => ({ photos: { ...d.photos, 'home.hero': { id: '', focus: { x: 50, y: 50 } } } })), { field: 'photos.home.hero', label: 'Layar pembuka: Foto belum dipilih' })
await need('site', with_('site', (d) => ({ lines: { ...d.lines, 'contact.whatsapp': '12345' } })), { field: 'lines.contact.whatsapp', label: 'WhatsApp, email, dan alamat: WhatsApp: tulis 10–15 angka dengan kode negara, contoh 6281234567890' })
await need('site', with_('site', (d) => ({ lines: { ...d.lines, 'contact.email': 'halo@' } })), { field: 'lines.contact.email', label: 'WhatsApp, email, dan alamat: Email: alamat email belum benar' })
await need('about', with_('about', () => ({ markets: [] })), { field: 'markets', label: 'Peta negara tujuan: Negara di peta: isi minimal satu negara' })
const sg = { code: 'SG', status: 'active', side: 'left' }
await need('about', with_('about', () => ({ markets: [sg, sg] })), { field: 'markets.1', label: 'Peta negara tujuan: Negara di peta: Singapura ada dua kali' })
await need('about', with_('about', () => ({ markets: [sg, { ...sg, code: '' }] })), { field: 'markets.1', label: 'Peta negara tujuan: Negara di peta: negara 2 belum dipilih' })
await need('certificates', { ...content('certificates'), certificates: [{ name: { en: 'ISO', id: '' }, file: { file: '', name: '' }, unconfirmed: false }] }, { field: 'certificates.0.name', label: 'Sertifikat 1: Nama', langs: ['id'] })
const gone = { field: 'photos.home.quality.panel.proof', label: 'Mutu dan pemeriksaan, Panel 3 — sertifikat: Foto sudah dihapus, pilih lagi' }
await need('home', with_('home', (d) => ({ photos: { ...d.photos, 'home.quality.panel.proof': { id: 'hilang-aaaa', focus: { x: 1, y: 1 } } } })), { ...gone, text: gone.label })
const pdfGone = (field, label) => ({ field, label, text: label })
await need('site', with_('site', () => ({ files: { catalogue: { file: 'hilang-bbbb', name: 'x.pdf' } } })), pdfGone('files.catalogue', 'PDF katalog sudah tidak ada, unggah lagi'))
await need('certificates', with_('certificates', (d) => ({ certificates: d.certificates.map((c, i) => (i === 1 ? { ...c, file: { file: 'hilang-cccc', name: 'x.pdf' } } : c)) })), pdfGone('certificates.1.file', 'PDF sertifikat 2 sudah tidak ada, unggah lagi'))
assert.deepEqual((await read()).pages, {})
check('Publish names the field that is missing, wrong or whose file is gone')

// --- publishing -------------------------------------------------------------------------------------------------------
for (const key of PAGE_KEYS) {
  const at = version()
  const saved = await hit('PUT', `/api/pages/${key}`, { content: content(key) })
  assert.deepEqual([saved.dirty, saved.draft, pageIssues(key, saved.draft)], [true, content(key), []])
  await hit('POST', `/api/pages/${key}/publish`)
  assert.notEqual(version(), at)
  assert.deepEqual([row(key).dirty, row(key).published, row(key).updated_by], [0, row(key).draft, 'Editor BSL'])
  assert.equal((await hit('PUT', `/api/pages/${key}`, { content: content(key) })).dirty, false)
}
const live = await read()
assert.deepEqual(live.pages, Object.fromEntries(PAGE_KEYS.map((key) => [key, content(key)])))
assert.equal(live.products, null, 'pages do not hide the products that ship with the site')
assert.deepEqual(Object.keys(live.media), [photo])
check('every page publishes and reaches the website, also while there are no products yet')

const pdf = (await hit('POST', '/api/media/files', pdfForm('iso.pdf'), 201)).id
const iso = { ...content('certificates'), certificates: [{ name: { en: 'ISO 22000', id: 'ISO 22000' }, file: { file: pdf, name: 'iso.pdf' }, unconfirmed: false }] }
await hit('PUT', '/api/pages/certificates', { content: iso })
assert.equal((await read()).pages.certificates.certificates.length, 4)
await hit('POST', '/api/pages/certificates/publish')
assert.deepEqual((await read()).pages.certificates.certificates, iso.certificates)
check('a certificate with its PDF shows after Publish')

await hit('PUT', '/api/pages/site', { content: { ...site_, lines: { ...site_.lines, 'contact.whatsapp': ' 0812-3456 7890', 'contact.instagram': 'https://www.instagram.com/bumisarilestari.id/?hl=id' } } })
const { lines } = (await hit('GET', '/api/pages/site')).draft
assert.deepEqual([lines['contact.whatsapp'], lines['contact.instagram']], ['6281234567890', 'bumisarilestari.id'])
assert.deepEqual(['+65 8123 4567', '0065 8123 4567', '62 812', ''].map((v) => cleanLine('phone', v)), ['6581234567', '6581234567', '62812', ''])
assert.equal(cleanLine('account', '@bsl'), 'bsl')
check('phone numbers and Instagram links are kept in one form')

// --- photos in use --------------------------------------------------------------------------------------------------
const { items } = await hit('GET', '/api/media')
assert.deepEqual(items.find((m) => m.id === photo).usedIn.map((u) => `${u.group}: ${u.title}`).sort(), PAGE_KEYS.filter((k) => Object.keys(content(k).photos).length).map((k) => `Halaman: ${PAGES[k].title}`).sort())
assert.equal((await web.request('DELETE', `/api/media/${photo}`)).status, 409)
check('Media says which pages use a photo and does not let it go')

// --- preview --------------------------------------------------------------------------------------------------------
const draft = content('about')
draft.text['about.goals.kicker'] = { en: 'Draft', id: 'Draf' }
await hit('PUT', '/api/pages/about', { content: draft })
const now = await read()
const shown = await hit('POST', '/api/pages/about/preview', { lang: 'en' })
const preview = await site.readPreviewSnapshot(env, shown.token, now)
assert.deepEqual([preview.kind, preview.ref, preview.snapshot.pages.about.text['about.goals.kicker'].en, preview.snapshot.pages.home], ['page', 'about', 'Draft', now.pages.home])
assert.notEqual((await read()).pages.about.text['about.goals.kicker'].en, 'Draft')
const paths = await Promise.all(PAGE_KEYS.map(async (key) => (await hit('POST', `/api/pages/${key}/preview`, { lang: 'id' })).path.replace(/=[^#]+/, '=T')))
assert.deepEqual(paths, ['/id?preview=T', '/id/about?preview=T', '/id/products?preview=T', '/id/news?preview=T', '/id/contact?preview=T', '/id?preview=T', '/id/about?preview=T#certificates'])
check('a preview lays one draft over the live pages and opens where it shows')

// --- damaged and older rows -----------------------------------------------------------------------------------------
const set = (key, column, value) => env.CONTENT_DB.db.prepare(`UPDATE pages SET ${column} = ? WHERE key = ?`).run(value, key)
set('news', 'published', '{not json')
set('contact', 'published', JSON.stringify({ text: { 'contactPage.title': { en: 'Hi', id: 'Halo' }, 'contactPage.email': 5 } }))
set('contact', 'draft', JSON.stringify({ text: { 'contactPage.title': { en: 'Hi', id: 'Halo' }, 'dulu.ada': { en: 'x', id: 'x' } } }))
env.CONTENT_DB.db.exec("UPDATE meta SET value = value || 'x'")
const { error } = console
const said = []
console.error = (...a) => said.push(a.join(' '))
const odd = await read()
console.error = error
assert.equal(odd.pages.news, undefined)
assert.match(said.join(), /page news is not usable/)
assert.deepEqual(odd.pages.contact.text, { 'contactPage.title': { en: 'Hi', id: 'Halo' } })
const older = (await hit('GET', '/api/pages/contact')).draft
assert.deepEqual([older.text['contactPage.title'].id, older.text['contactPage.email'], older.text['dulu.ada']], ['Halo', { en: '', id: '' }, undefined])
assert.deepEqual(completePage('contact', null), blankPage('contact'))
check('one damaged page is skipped; an older draft opens with the fields a page has now')

// --- the pictures an editor picks a section by --------------------------------------------------------------------------
for (const [key, page] of Object.entries(PAGES)) {
  const ids = page.sections.map((s) => s.id)
  assert.equal(new Set(ids).size, ids.length, `${key}: dua bagian memakai id yang sama`)
  const pictured = ids.filter((id) => id !== 'google')
  assert.deepEqual(Object.keys(SHOTS[key]).sort(), [...pictured].sort(), `${key}: scripts/section-shots.config.mjs`)
  for (const id of pictured) assert.ok(existsSync(new URL(`../public/sections/${key}-${id}.webp`, import.meta.url)), `gambar ${key}-${id}.webp belum ada (npm run shots)`)
}
check('every section of a page has its picture')

console.log(`\n${checks.length} checks passed`)
