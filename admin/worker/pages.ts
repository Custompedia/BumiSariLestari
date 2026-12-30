import { Hono, type Context } from 'hono'
import type { z } from 'zod'
import { now, type AppEnv, type Env } from './env'
import { firstError } from './validate'
import { pageContent } from './schemas'
import { bumpVersion } from './version'
import { addVersionRoutes, keepVersion } from './versions'
import { createPreview, langOf } from './preview'
import { missingMediaIssues } from './mediaRefs'
import { issuesMessage } from '../../cms/checklist'
import { pageChanges } from '../../cms/changes'
import { completePage, isPageKey, keepAdminFields, pageIssues, type PageDoc, type PageKey } from '../../cms/pages'

/*
 * The texts and photos of each page, and what the pages share: one document each in `pages`, with a draft and a
 * published copy like products, but only Simpan and Publish (no Turunkan, no Trash). What a page holds is listed in
 * cms/pages.ts. One never saved reads as an empty form. Sections marked adminOnly stay as they are when someone else
 * saves.
 */

interface PageRow {
  key: PageKey
  draft: string
  published: string | null
  dirty: number
  updated_by: string | null
  updated_at: string
  published_at: string | null
}

const SCHEMAS = new Map<PageKey, z.ZodType<PageDoc>>()
function schemaOf(key: PageKey) {
  const schema = SCHEMAS.get(key) ?? pageContent(key)
  SCHEMAS.set(key, schema)
  return schema
}

const pageRow = (env: Env, key: PageKey) => env.CONTENT_DB.prepare('SELECT * FROM pages WHERE key = ?').bind(key).first<PageRow>()
/** The draft as the page's form expects it: a field added by a later release starts empty. */
const draftOf = (key: PageKey, row: PageRow | null) => completePage(key, row ? (JSON.parse(row.draft) as PageDoc) : null)

export const pagesApi = new Hono<AppEnv>()

const keyOf = (c: Context<AppEnv>): PageKey | null => {
  const k = c.req.param('key')
  return isPageKey(k) ? k : null
}
const unknownPage = (c: Context<AppEnv>) => c.json({ error: 'not_found', message: 'Halaman tidak dikenal.' }, 404)

pagesApi.get('/', async (c) => {
  const { results } = await c.env.CONTENT_DB.prepare('SELECT key, dirty, updated_by, updated_at, published_at, published IS NOT NULL AS ever_published FROM pages').all()
  return c.json({ items: results })
})

pagesApi.get('/:key', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  const r = await pageRow(c.env, key)
  return c.json({
    key,
    saved: !!r,
    draft: draftOf(key, r),
    // what the website shows, to tell which English texts are behind
    live: r?.published ? completePage(key, JSON.parse(r.published) as PageDoc) : null,
    published: !!r?.published,
    dirty: !!r?.dirty,
    updated_by: r?.updated_by ?? null,
    updated_at: r?.updated_at ?? null,
    published_at: r?.published_at ?? null,
  })
})

pagesApi.put('/:key', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  const body = (await c.req.json().catch(() => null)) as { content?: unknown } | null
  const parsed = schemaOf(key).safeParse(body?.content)
  // a text that is too long names its own field; anything else keeps its path
  if (!parsed.success) return c.json({ error: 'invalid', message: parsed.error.issues[0]?.code === 'too_big' ? parsed.error.issues[0].message : firstError(parsed.error) }, 400)
  const row = await pageRow(c.env, key)
  const doc = c.get('user').role === 'admin' ? parsed.data : keepAdminFields(key, draftOf(key, row), parsed.data)
  const json = JSON.stringify(doc)
  const dirty = row?.published === json ? 0 : 1
  const at = now()
  await c.env.CONTENT_DB.prepare(
    'INSERT INTO pages (key, draft, dirty, updated_by, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET draft = excluded.draft, dirty = excluded.dirty, updated_by = excluded.updated_by, updated_at = excluded.updated_at',
  )
    .bind(key, json, dirty, c.get('user').name, at)
    .run()
  return c.json({ updated_at: at, dirty: !!dirty, draft: doc })
})

pagesApi.post('/:key/publish', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  const row = await pageRow(c.env, key)
  if (!row) return c.json({ error: 'not_saved', message: 'Simpan halaman ini dulu.' }, 400)
  const doc = draftOf(key, row)
  const issues = [...pageIssues(key, doc), ...(await missingMediaIssues(c.env, doc, key))]
  if (issues.length) return c.json({ error: 'incomplete', message: issuesMessage(issues), issues }, 400)
  const at = now()
  // exactly the draft that was checked goes live; a save that landed meanwhile stays a draft (dirty = 1)
  const done = await c.env.CONTENT_DB.batch([
    c.env.CONTENT_DB.prepare('UPDATE pages SET published = ?1, dirty = (draft != ?1), published_at = ?2 WHERE key = ?3').bind(row.draft, at, key),
    bumpVersion(c.env),
    ...keepVersion(c.env, { kind: 'page', ref: key, content: row.draft, by: c.get('user').name, before: row, live: { table: 'pages', key: 'key' } }),
  ])
  if (!done[0].meta.changes) return c.json({ error: 'changed', message: 'Data berubah di tempat lain. Muat ulang lalu coba lagi.' }, 409)
  return c.json({ published_at: at })
})

pagesApi.post('/:key/preview', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  const row = await pageRow(c.env, key)
  return c.json(await createPreview(c.env, 'page', key, JSON.stringify(draftOf(key, row)), await langOf(c)))
})

addVersionRoutes<PageDoc>(pagesApi, {
  kind: 'page',
  param: 'key',
  load: async (c) => {
    const key = keyOf(c)
    const row = key && (await pageRow(c.env, key))
    return row ? { ref: row.key, published: row.published, preview: row.key } : null
  },
  read: (json, ref) => completePage(ref as PageKey, JSON.parse(json) as PageDoc),
  changes: (a, b, ref) => pageChanges(ref as PageKey, a, b),
})
