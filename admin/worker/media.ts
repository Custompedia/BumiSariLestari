import { Hono } from 'hono'
import { z } from 'zod'
import { now, type AppEnv, type Env } from './env'
import { firstError } from './validate'
import { MEDIA_MAX_SIDE, MEDIA_WIDTHS } from '../../cms/content'
import { PAGES, type PageKey } from '../../cms/pages'

/*
 * Images. The dashboard resizes every upload in the browser (WebP at MEDIA_WIDTHS, never wider than the
 * original) and sends the sizes together with the original. They are stored in R2 as media/{id}-{width}.webp and served
 * at /media/{id}-{width}.webp (cms/media.ts) by this Worker and the website's. PDFs go in
 * as they are, as media/{id}.pdf, listed in `files`.
 */

const MAX_WIDTH = MEDIA_WIDTHS[MEDIA_WIDTHS.length - 1] // the widest size the dashboard ever makes
const MAX_ORIGINAL = 40 * 1024 * 1024
const MAX_VARIANT = 8 * 1024 * 1024
const MAX_PDF = 25 * 1024 * 1024

export const mediaApi = new Hono<AppEnv>()

function slugify(name: string) {
  const base = name.replace(/\.[a-z0-9]+$/i, '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  return base.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'image'
}
const shortId = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 6)

export type Use = { title: string; group: 'Produk' | 'Halaman'; kind: 'product' | 'page' }
type Used = { title: string; draft: string; published: string | null }
const TABLES: { table: string; title: string; group: Use['group']; kind: Use['kind'] }[] = [
  { table: 'products', title: 'title', group: 'Produk', kind: 'product' },
  { table: 'pages', title: 'key', group: 'Halaman', kind: 'page' },
]

/**
 * Where every media or file id is used: { id: [{ title: 'Ubi Ungu', group: 'Produk', kind: 'product' }, ...] }.
 * `versions` also counts the kept earlier versions (worker/versions.ts): the weekly cleanup leaves their photos, but they do
 * not stop anyone from deleting a photo by hand.
 * Draft and published copies both count, Trash included: a restorable record keeps its photos until it is deleted for good.
 */
export async function mediaUsage(env: Env, { versions = false } = {}) {
  const records = await env.CONTENT_DB.batch<Used>(TABLES.map((t) => env.CONTENT_DB.prepare(`SELECT ${t.title} AS title, draft, published FROM ${t.table}`)))
  const used = new Map<string, Use[]>()
  const add = (id: string, use: Use) => {
    const list = used.get(id) ?? []
    if (!list.some((u) => u.title === use.title && u.kind === use.kind)) list.push(use)
    used.set(id, list)
  }
  const scan = (json: string | null, use: Use) => {
    if (json) for (const m of json.matchAll(/"([a-z0-9-]{1,80})"/g)) add(m[1], use)
  }
  TABLES.forEach(({ group, kind }, i) => {
    for (const r of records[i].results) for (const json of [r.draft, r.published]) scan(json, { title: kind === 'page' ? PAGES[r.title as PageKey].title : r.title, group, kind })
  })
  if (versions) {
    const { results } = await env.CONTENT_DB.prepare('SELECT content FROM versions').all<{ content: string }>()
    for (const v of results) scan(v.content, { title: 'Versi sebelumnya', group: 'Halaman', kind: 'page' })
  }
  return used
}

mediaApi.get('/', async (c) => {
  const [{ results }, used] = await Promise.all([
    c.env.MEDIA_DB.prepare('SELECT * FROM media ORDER BY created_at DESC, id').all<Record<string, unknown> & { id: string; sizes: string }>(),
    mediaUsage(c.env),
  ])
  return c.json({ items: results.map((m) => ({ ...m, sizes: JSON.parse(m.sizes), usedIn: used.get(m.id) ?? [] })) })
})

const uploadMeta = z
  .object({
    filename: z.string().min(1).max(200),
    w: z.number().int().min(1).max(MAX_WIDTH),
    h: z.number().int().min(1).max(MEDIA_MAX_SIDE),
    color: z.string().regex(/^#[0-9a-f]{6}$/i),
    sizes: z.array(z.number().int().min(1).max(MAX_WIDTH)).min(1).max(MEDIA_WIDTHS.length + 1),
  })
  .superRefine((m, ctx) => {
    // what the dashboard sends: the standard widths narrower than the image, then the image's own width
    const ok = m.sizes.every((s, i) => (i === 0 || s > m.sizes[i - 1]) && (i === m.sizes.length - 1 ? s === m.w : MEDIA_WIDTHS.includes(s)))
    if (!ok) ctx.addIssue({ code: 'custom', path: ['sizes'], message: 'Daftar ukuran tidak valid.' })
  })

mediaApi.post('/', async (c) => {
  const form = await c.req.formData().catch(() => null)
  const unreadable = { error: 'invalid', message: 'Upload tidak terbaca.' }
  if (!form) return c.json(unreadable, 400)
  let raw: unknown
  try {
    raw = JSON.parse(String(form.get('meta') ?? '{}'))
  } catch {
    return c.json(unreadable, 400)
  }
  const meta = uploadMeta.safeParse(raw)
  if (!meta.success) return c.json({ error: 'invalid', message: firstError(meta.error) }, 400)
  const m = meta.data

  const variants: [number, File][] = []
  for (const w of m.sizes) {
    const f = form.get(`w${w}`)
    if (!(f instanceof File) || f.type !== 'image/webp' || f.size > MAX_VARIANT) return c.json({ error: 'invalid', message: `Ukuran ${w}px tidak valid.` }, 400)
    variants.push([w, f])
  }
  const original = form.get('original')
  if (original instanceof File && original.size > MAX_ORIGINAL) return c.json({ error: 'too_large', message: 'File asli lebih dari 40 MB.' }, 413)

  let id = `${slugify(m.filename)}-${shortId()}`
  while (await c.env.MEDIA_DB.prepare('SELECT 1 FROM media WHERE id = ?').bind(id).first()) id = `${slugify(m.filename)}-${shortId()}`

  const cache = 'public, max-age=31536000, immutable' // a file never changes under its name
  const keys = variants.map(([w]) => `media/${id}-${w}.webp`)
  const originalKey = original instanceof File ? `${id}/${m.filename.replace(/[^\w.-]+/g, '_')}` : null
  try {
    await Promise.all(variants.map(([, f], i) => c.env.MEDIA.put(keys[i], f.stream(), { httpMetadata: { contentType: 'image/webp', cacheControl: cache } })))
    if (original instanceof File && originalKey) await c.env.ORIGINALS.put(originalKey, original.stream(), { httpMetadata: { contentType: original.type || 'application/octet-stream' } })
    const bytes = variants.reduce((s, [, f]) => s + f.size, 0)
    await c.env.MEDIA_DB.prepare(
      'INSERT INTO media (id, filename, w, h, color, sizes, bytes, original_bytes, original_key, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(id, m.filename, m.w, m.h, m.color.toLowerCase(), JSON.stringify(m.sizes), bytes, original instanceof File ? original.size : 0, originalKey, c.get('user').username).run()
  } catch (e) {
    // nothing may stay in R2 without a row pointing at it
    await Promise.allSettled([c.env.MEDIA.delete(keys), originalKey ? c.env.ORIGINALS.delete(originalKey) : undefined])
    throw e
  }
  return c.json({ id, w: m.w, h: m.h, c: m.color.toLowerCase(), s: m.sizes }, 201)
})

/** One PDF (form field `file`), stored as it is. */
mediaApi.post('/files', async (c) => {
  const form = await c.req.formData().catch(() => null)
  const file = form?.get('file')
  if (!(file instanceof File)) return c.json({ error: 'invalid', message: 'Upload tidak terbaca.' }, 400)
  if (file.size > MAX_PDF) return c.json({ error: 'too_large', message: 'File PDF lebih dari 25 MB. Kecilkan dulu, misalnya dengan “Compress PDF”.' }, 413)
  // the name proves nothing: every PDF starts with these bytes
  if ((await file.slice(0, 5).text()) !== '%PDF-') return c.json({ error: 'invalid', message: 'File ini bukan PDF.' }, 400)
  const name = file.name.slice(0, 200) || 'katalog.pdf'
  let id = `${slugify(name)}-${shortId()}`
  while (await c.env.MEDIA_DB.prepare('SELECT 1 FROM files WHERE id = ?').bind(id).first()) id = `${slugify(name)}-${shortId()}`
  const key = `media/${id}.pdf`
  await c.env.MEDIA.put(key, file, { httpMetadata: { contentType: 'application/pdf', cacheControl: 'public, max-age=31536000, immutable' } })
  try {
    await c.env.MEDIA_DB.prepare('INSERT INTO files (id, filename, bytes, created_by) VALUES (?, ?, ?, ?)').bind(id, name, file.size, c.get('user').username).run()
  } catch (e) {
    await c.env.MEDIA.delete(key).catch(() => {})
    throw e
  }
  return c.json({ id, name, bytes: file.size }, 201)
})

mediaApi.delete('/:id', async (c) => {
  const id = c.req.param('id')
  const row = await c.env.MEDIA_DB.prepare('SELECT sizes, original_key FROM media WHERE id = ?').bind(id).first<{ sizes: string; original_key: string | null }>()
  if (!row) return c.json({ error: 'not_found', message: 'Foto tidak ditemukan.' }, 404)
  const usedIn = (await mediaUsage(c.env)).get(id) ?? []
  if (usedIn.length) return c.json({ error: 'in_use', message: `Foto masih dipakai di: ${usedIn.map((u) => u.title).join(', ')}.`, usedIn }, 409)
  await c.env.MEDIA.delete((JSON.parse(row.sizes) as number[]).map((w) => `media/${id}-${w}.webp`))
  if (row.original_key) await c.env.ORIGINALS.delete(row.original_key)
  await c.env.MEDIA_DB.prepare('DELETE FROM media WHERE id = ?').bind(id).run()
  return c.json({ ok: true })
})

const UNUSED_DAYS = 7

type Stored = { table: 'media' | 'files'; id: string; keys: string[]; original_key: string | null; created_at: string; unused_since: string | null }

/** Everything uploaded, with its files in the media bucket. */
async function stored(env: Env): Promise<Stored[]> {
  const [media, files] = await env.MEDIA_DB.batch<{ id: string; sizes: string; original_key: string | null; created_at: string; unused_since: string | null }>([
    env.MEDIA_DB.prepare('SELECT id, sizes, original_key, created_at, unused_since FROM media'),
    env.MEDIA_DB.prepare("SELECT id, '[]' AS sizes, NULL AS original_key, created_at, unused_since FROM files"),
  ])
  return [
    ...media.results.map((m) => ({ ...m, table: 'media' as const, keys: (JSON.parse(m.sizes) as number[]).map((w) => `media/${m.id}-${w}.webp`) })),
    ...files.results.map((f) => ({ ...f, table: 'files' as const, keys: [`media/${f.id}.pdf`] })),
  ]
}

/**
 * Delete every image and PDF nothing has used for a week. The weekly run records what it sees: one in use gets
 * unused_since cleared, an unused one gets it set (the first time), and only one that has been unused since before
 * the cutoff AND was uploaded before it is removed. So nothing is ever deleted on the run that first finds it unused.
 */
export async function cleanupMedia(env: Env) {
  const used = await mediaUsage(env, { versions: true })
  const items = await stored(env)
  if (!items.length) return 0

  if (!used.size) {
    // Nothing used at all is what a misconfigured (empty) content database looks like: never delete on that evidence.
    const content = await env.CONTENT_DB.prepare(`SELECT ${TABLES.map((t) => `(SELECT COUNT(*) FROM ${t.table})`).join(' + ')} AS n`).first<{ n: number }>()
    if (!content?.n) {
      console.warn('media cleanup skipped: the content database is empty but media rows exist')
      return 0
    }
  }

  const at = now()
  const before = new Date(Date.now() - UNUSED_DAYS * 864e5).toISOString()
  const mark = (m: Stored, value: string | null) => env.MEDIA_DB.prepare(`UPDATE ${m.table} SET unused_since = ? WHERE id = ?`).bind(value, m.id).run()
  const due: Stored[] = []
  for (const m of items) {
    if (used.has(m.id)) {
      if (m.unused_since) await mark(m, null)
    } else if (!m.unused_since) await mark(m, at)
    else if (m.unused_since < before && m.created_at < before) due.push(m)
  }
  if (!due.length) return 0

  const again = await mediaUsage(env, { versions: true }) // used by something saved while this run was working? then it stays
  let n = 0
  for (const m of due) {
    if (again.has(m.id)) continue
    await env.MEDIA.delete(m.keys)
    if (m.original_key) await env.ORIGINALS.delete(m.original_key)
    await env.MEDIA_DB.prepare(`DELETE FROM ${m.table} WHERE id = ?`).bind(m.id).run()
    n++
  }
  return n
}
