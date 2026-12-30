import { Hono, type Context } from 'hono'
import type { z } from 'zod'
import { now, type AppEnv, type Env } from './env'
import { isUniqueError, requireAdmin } from './auth'
import { firstError } from './validate'
import { catalogueOrder, productContent } from './schemas'
import { bumpVersion } from './version'
import { addVersionRoutes, dropVersions, keepVersion } from './versions'
import { createPreview, langOf } from './preview'
import { missingMediaIssues } from './mediaRefs'
import { issuesMessage, productIssues, type Issue } from '../../cms/checklist'
import { productChanges } from '../../cms/changes'
import { blankProduct, type ProductContent, type RecordState } from '../../cms/content'

/*
 * The life of a record:
 *   Draft ──Publish──► Tayang ──Turunkan──► Diturunkan ──Publish──► Tayang;  any ──► Trash ──► Pulihkan / Hapus permanen (admin)
 * Saving changes only `draft`. Publish copies it to `published` and changes meta.version in one D1 batch, so a
 * failure halfway leaves both as they were. The address (slug) is fixed from the first Publish on, so a shared link
 * never breaks. The order on the website (catalogueOrderRoutes) is live as soon as it is saved.
 */

export type Kind = 'product'
type Content = ProductContent

interface Row {
  id: number
  slug: string
  state: RecordState
  title: string
  draft: string
  published: string | null
  dirty: number
  created_by: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  published_at: string | null
  trashed_at: string | null
}

/** `order` is the column beside slug and title that the list needs, taken from the draft by `orderOf`. */
const CONFIG = {
  product: {
    table: 'products',
    noun: 'Produk',
    schema: productContent as z.ZodType<Content>,
    issues: productIssues,
    order: 'category',
    orderOf: (c: Content) => c.category,
    cols: `category, json_extract(draft, '$.photo.id') AS poster, json_extract(draft, '$.cutout.id') AS cutout,
        json_extract(draft, '$.featured') AS featured, json_extract(draft, '$.priority') AS priority, json_extract(draft, '$.unconfirmed') AS unconfirmed,
        json_extract(draft, '$.price') AS price, json_array_length(draft, '$.harvestMonths') AS months,
        NOT EXISTS (SELECT 1 FROM json_each(draft, '$.packing') AS k WHERE json_extract(k.value, '$.grossWeightKg') IS NULL) AS weighed`,
  },
}

/** The Indonesian name, for lists and search. */
const titleOf = (c: Content) => c.name.id.trim() || c.name.en.trim() || 'Tanpa nama'

export function contentRoutes(kind: Kind) {
  const { table, noun, schema, issues: checklist, order, orderOf, cols } = CONFIG[kind]
  const app = new Hono<AppEnv>()

  // an id that is not a positive whole number ("abc", "-1", "1.5") is simply not there
  const load = async (env: Env, id: string) => (/^[1-9]\d{0,14}$/.test(id) ? env.CONTENT_DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(Number(id)).first<Row>() : null)
  const notFound = (c: Context<AppEnv>) => c.json({ error: 'not_found', message: `${noun} tidak ditemukan.` }, 404)
  const inTrash = (c: Context<AppEnv>) => c.json({ error: 'trashed', message: `${noun} ini ada di tempat sampah. Kembalikan dulu.` }, 400)
  const changed = (c: Context<AppEnv>) => c.json({ error: 'changed', message: 'Data berubah di tempat lain. Muat ulang lalu coba lagi.' }, 409)
  const taken = (c: Context<AppEnv>, slug: string) => c.json({ error: 'taken', message: `Alamat “${slug}” sudah dipakai ${noun.toLowerCase()} lain. Ganti alamatnya.` }, 409)
  const parse = async (c: Context<AppEnv>) => schema.safeParse(((await c.req.json().catch(() => null)) as { content?: unknown } | null)?.content)
  const slugTaken = async (env: Env, slug: string, id: number | null) => !!(await env.CONTENT_DB.prepare(`SELECT 1 FROM ${table} WHERE slug = ? AND id IS NOT ?`).bind(slug, id).first())
  const issuesOf = async (env: Env, content: Content): Promise<Issue[]> => [...checklist(content), ...(await missingMediaIssues(env, content))]
  /** Statements of a batch: did the guarded UPDATE (always the first) touch its row? */
  const applied = (results: { meta?: { changes?: number } }[]) => (results[0]?.meta?.changes ?? 0) > 0

  app.get('/', async (c) => {
    const { results } = await c.env.CONTENT_DB.prepare(
      `SELECT id, slug, state, title, dirty, updated_by, updated_at, published_at, published IS NOT NULL AS ever_published,
        ${cols}
       FROM ${table} ORDER BY id`,
    ).all()
    return c.json({ items: results })
  })

  app.get('/:id', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    return c.json({ ...r, draft: JSON.parse(r.draft), published: r.published ? JSON.parse(r.published) : null })
  })

  app.post('/', async (c) => {
    const p = await parse(c)
    if (!p.success) return c.json({ error: 'invalid', message: firstError(p.error) }, 400)
    const d = p.data
    if (await slugTaken(c.env, d.slug, null)) return taken(c, d.slug)
    const who = c.get('user').name
    const at = now()
    try {
      const r = await c.env.CONTENT_DB.prepare(
        `INSERT INTO ${table} (slug, title, ${order}, draft, dirty, created_by, updated_by, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?) RETURNING id`,
      )
        .bind(d.slug, titleOf(d), orderOf(d), JSON.stringify(d), who, who, at, at)
        .first<{ id: number }>()
      return c.json({ id: r!.id }, 201)
    } catch (e) {
      if (isUniqueError(e)) return taken(c, d.slug)
      throw e
    }
  })

  app.put('/:id', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state === 'trashed') return inTrash(c)
    const p = await parse(c)
    if (!p.success) return c.json({ error: 'invalid', message: firstError(p.error) }, 400)
    const d = p.data
    if (d.slug !== r.slug) {
      if (r.published) return c.json({ error: 'slug_locked', message: 'Alamat halaman tidak bisa diubah setelah pernah tayang, supaya link yang sudah dibagikan tidak rusak.' }, 409)
      if (await slugTaken(c.env, d.slug, r.id)) return taken(c, d.slug)
    }
    const json = JSON.stringify(d)
    const dirty = r.published === json ? 0 : 1
    const at = now()
    try {
      await c.env.CONTENT_DB.prepare(`UPDATE ${table} SET slug = ?, title = ?, ${order} = ?, draft = ?, dirty = ?, updated_by = ?, updated_at = ? WHERE id = ?`)
        .bind(d.slug, titleOf(d), orderOf(d), json, dirty, c.get('user').name, at, r.id)
        .run()
    } catch (e) {
      if (isUniqueError(e)) return taken(c, d.slug)
      throw e
    }
    return c.json({ updated_at: at, dirty: !!dirty })
  })

  app.post('/:id/publish', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state === 'trashed') return inTrash(c)
    const checked = r.draft // exactly this draft is what goes live, even if a save lands meanwhile
    const issues = await issuesOf(c.env, JSON.parse(checked) as Content)
    if (issues.length) return c.json({ error: 'incomplete', message: issuesMessage(issues), issues }, 400)
    // "Tayang sejak": kept while it stays live, a new date when it comes back
    const publishedAt = r.state === 'published' && r.published_at ? r.published_at : now()
    const done = await c.env.CONTENT_DB.batch([
      c.env.CONTENT_DB.prepare(
        `UPDATE ${table} SET state = 'published', published = ?1, dirty = (draft != ?1), published_at = ?2 WHERE id = ?3 AND state = ?4 AND state != 'trashed'`,
      ).bind(checked, publishedAt, r.id, r.state),
      bumpVersion(c.env),
      ...keepVersion(c.env, { kind, ref: String(r.id), content: checked, by: c.get('user').name, before: r, live: { table, key: 'id' } }),
    ])
    if (!applied(done)) return changed(c)
    return c.json({ published_at: publishedAt })
  })

  app.post('/:id/takedown', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state !== 'published') return c.json({ error: 'not_live', message: `Hanya ${noun.toLowerCase()} yang sedang tayang yang bisa disembunyikan.` }, 400)
    const done = await c.env.CONTENT_DB.batch([
      c.env.CONTENT_DB.prepare(`UPDATE ${table} SET state = 'taken_down' WHERE id = ? AND state = 'published'`).bind(r.id),
      bumpVersion(c.env),
    ])
    if (!applied(done)) return changed(c)
    return c.json({ state: 'taken_down' })
  })

  app.post('/:id/trash', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state === 'trashed') return c.json({ state: 'trashed' })
    const statements = [c.env.CONTENT_DB.prepare(`UPDATE ${table} SET state = 'trashed', trashed_at = ? WHERE id = ? AND state = ?`).bind(now(), r.id, r.state)]
    if (r.state === 'published') statements.push(bumpVersion(c.env)) // it leaves the website
    if (!applied(await c.env.CONTENT_DB.batch(statements))) return changed(c)
    return c.json({ state: 'trashed' })
  })

  app.post('/:id/restore', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state !== 'trashed') return c.json({ error: 'not_trashed', message: `${noun} ini tidak ada di tempat sampah.` }, 400)
    const state: RecordState = r.published ? 'taken_down' : 'draft'
    await c.env.CONTENT_DB.prepare(`UPDATE ${table} SET state = ?, trashed_at = NULL WHERE id = ?`).bind(state, r.id).run()
    return c.json({ state })
  })

  app.delete('/:id', requireAdmin, async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state !== 'trashed') return c.json({ error: 'not_trashed', message: 'Pindahkan ke tempat sampah dulu sebelum menghapus permanen.' }, 400)
    const done = await c.env.CONTENT_DB.batch([c.env.CONTENT_DB.prepare(`DELETE FROM ${table} WHERE id = ? AND state = 'trashed'`).bind(r.id), dropVersions(c.env, kind, String(r.id), table)])
    if (!applied(done)) return changed(c)
    return c.json({ ok: true })
  })

  app.post('/:id/preview', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state === 'trashed') return inTrash(c)
    return c.json(await createPreview(c.env, kind, r.slug, r.draft, await langOf(c)))
  })

  addVersionRoutes<Content>(app, {
    kind,
    load: async (c) => {
      const r = await load(c.env, c.req.param('id') ?? '')
      return r && { ref: String(r.id), published: r.published, preview: r.slug }
    },
    // the address never changes once published; the rest may miss a field a later release added
    read: (json) => ({ ...blankProduct(), ...(JSON.parse(json) as Content) }),
    changes: (a, b) => productChanges(a, b),
  })

  return app
}

/** The order of the records on the website (/api/products/order, mounted before the records). */
export function catalogueOrderRoutes(kind: Kind) {
  const app = new Hono<AppEnv>()
  app.get('/', async (c) => {
    const r = await c.env.CONTENT_DB.prepare('SELECT ids FROM catalogue_order WHERE kind = ?').bind(kind).first<{ ids: string }>()
    return c.json({ ids: r ? (JSON.parse(r.ids) as number[]) : [] })
  })
  app.put('/', async (c) => {
    const p = catalogueOrder.safeParse(await c.req.json().catch(() => null))
    if (!p.success) return c.json({ error: 'invalid', message: firstError(p.error) }, 400)
    await c.env.CONTENT_DB.batch([
      c.env.CONTENT_DB.prepare('INSERT INTO catalogue_order (kind, ids) VALUES (?, ?) ON CONFLICT(kind) DO UPDATE SET ids = excluded.ids').bind(kind, JSON.stringify(p.data.ids)),
      bumpVersion(c.env),
    ])
    return c.json({ ok: true })
  })
  return app
}
