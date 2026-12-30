import type { Context, Hono } from 'hono'
import { now, type AppEnv, type Env } from './env'
import { createPreview, langOf } from './preview'
import type { PreviewRecord } from '../../cms/preview'

/*
 * "Versi sebelumnya": what each Publish put live. Choosing one only fills the form (nothing changes on the website until
 * it is published again), so the Worker lists them, hands one over and previews it, but never writes one back.
 */

export const KEEP = 20

type Kind = PreviewRecord['kind']

/**
 * The statements that keep what goes live, to follow the guarded UPDATE in the same batch: they do nothing when that one
 * changed nothing. The first time, what was live until now is kept too. The same content twice in a row is one version.
 */
export function keepVersion(env: Env, v: { kind: Kind; ref: string; content: string; by: string; before: { published: string | null; published_at: string | null }; live: { table: string; key: string } }) {
  const db = env.CONTENT_DB
  const isLive = `EXISTS (SELECT 1 FROM ${v.live.table} WHERE CAST(${v.live.key} AS TEXT) = ?2 AND published = ?3)`
  const first = v.before.published
    ? [
        db
          .prepare(`INSERT INTO versions (kind, ref, content, at) SELECT ?1, ?2, ?4, ?5 WHERE ${isLive} AND NOT EXISTS (SELECT 1 FROM versions WHERE kind = ?1 AND ref = ?2)`)
          .bind(v.kind, v.ref, v.content, v.before.published, v.before.published_at ?? now()),
      ]
    : []
  return [
    ...first,
    db
      .prepare(`INSERT INTO versions (kind, ref, content, by, at) SELECT ?1, ?2, ?3, ?4, ?5 WHERE ${isLive} AND ?3 IS NOT (SELECT content FROM versions WHERE kind = ?1 AND ref = ?2 ORDER BY id DESC LIMIT 1)`)
      .bind(v.kind, v.ref, v.content, v.by, now()),
    db.prepare('DELETE FROM versions WHERE kind = ?1 AND ref = ?2 AND id NOT IN (SELECT id FROM versions WHERE kind = ?1 AND ref = ?2 ORDER BY id DESC LIMIT ?3)').bind(v.kind, v.ref, KEEP),
  ]
}

/** With the record itself, once that is really gone. */
export const dropVersions = (env: Env, kind: Kind, ref: string, table: string) =>
  env.CONTENT_DB.prepare(`DELETE FROM versions WHERE kind = ?1 AND ref = ?2 AND NOT EXISTS (SELECT 1 FROM ${table} WHERE CAST(id AS TEXT) = ?2)`).bind(kind, ref)

interface VersionRow {
  id: number
  content: string
  by: string | null
  at: string
}

export function addVersionRoutes<T>(
  app: Hono<AppEnv>,
  { kind, param = 'id', load, read, changes }: { kind: Kind; param?: string; load: (c: Context<AppEnv>) => Promise<{ ref: string; published: string | null; preview: string } | null>; read: (json: string, ref: string) => T; changes: (before: T, after: T, ref: string) => string[] },
) {
  const gone = (c: Context<AppEnv>) => c.json({ error: 'not_found', message: 'Versi ini sudah tidak ada.' }, 404)
  const one = async (c: Context<AppEnv>) => {
    const record = await load(c)
    const id = Number(c.req.param('version'))
    if (!record || !Number.isSafeInteger(id)) return null
    const row = await c.env.CONTENT_DB.prepare('SELECT * FROM versions WHERE id = ? AND kind = ? AND ref = ?').bind(id, kind, record.ref).first<VersionRow>()
    return row && { record, content: read(row.content, record.ref) }
  }

  app.get(`/:${param}/versions`, async (c) => {
    const record = await load(c)
    if (!record) return c.json({ items: [] })
    const { results } = await c.env.CONTENT_DB.prepare('SELECT * FROM versions WHERE kind = ? AND ref = ? ORDER BY id DESC').bind(kind, record.ref).all<VersionRow>()
    const docs = results.map((r) => read(r.content, record.ref))
    const live = results.findIndex((r) => r.content === record.published)
    return c.json({ items: results.map((r, i) => ({ id: r.id, by: r.by, at: r.at, live: i === live, changes: docs[i + 1] ? changes(docs[i + 1], docs[i], record.ref) : [] })) })
  })

  app.get(`/:${param}/versions/:version`, async (c) => {
    const v = await one(c)
    return v ? c.json({ content: v.content }) : gone(c)
  })

  app.post(`/:${param}/versions/:version/preview`, async (c) => {
    const v = await one(c)
    return v ? c.json(await createPreview(c.env, kind, v.record.preview, JSON.stringify(v.content), await langOf(c))) : gone(c)
  })
}
