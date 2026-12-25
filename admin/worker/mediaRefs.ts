import type { Env } from './env'
import type { Issue } from '../../cms/checklist'
import { photoId } from '../../cms/content'
import { fieldsOf, photoLabel, type PageKey } from '../../cms/pages'

/*
 * Publish needs every photo a draft points at to still be in Media (a photo can be deleted while a draft that
 * references it is not live yet). The path is the field the dashboard jumps to. The same goes for PDFs: objects with a
 * string `file`.
 */

export interface MediaRef {
  id: string
  field: string
}

const isFile = (o: Record<string, unknown>) => (typeof o.file === 'string' ? o.file : '')

function refsOf(doc: unknown, idOf: (o: Record<string, unknown>) => string, path = ''): MediaRef[] {
  if (Array.isArray(doc)) return doc.flatMap((v, i) => refsOf(v, idOf, path ? `${path}.${i}` : String(i)))
  if (!doc || typeof doc !== 'object') return []
  const o = doc as Record<string, unknown>
  const id = idOf(o)
  const own: MediaRef[] = id ? [{ id, field: path }] : []
  return own.concat(Object.entries(o).flatMap(([k, v]) => refsOf(v, idOf, path ? `${path}.${k}` : k)))
}
export const mediaRefs = (doc: unknown) => refsOf(doc, photoId)

const FIELD_NAME: Record<string, string> = { photo: 'utama', cutout: 'tanpa latar', wide: 'lebar' }
/** "Foto utama", or on a page "Pembuka: Foto". */
const photoName = (field: string, page?: PageKey) => (page ? photoLabel(page, field.replace(/^photos\./, '')) : `Foto ${FIELD_NAME[field] ?? field}`)
/** "Sertifikat 2" for certificates.1.file, else the label of the file's field. */
function fileName(field: string, page?: PageKey) {
  const at = /^certificates\.(\d+)/.exec(field)
  if (at) return `PDF sertifikat ${Number(at[1]) + 1}`
  return (page && fieldsOf(page).find(({ field: f }) => f.kind === 'file' && `files.${f.key}` === field)?.field.label) || 'File PDF'
}

/** D1 allows 100 values per statement. */
const CHUNK = 90

/** The refs whose row is gone from `table`. */
async function missing(env: Env, table: 'media' | 'files', refs: MediaRef[]) {
  const ids = [...new Set(refs.map((r) => r.id))]
  const present = new Set<string>()
  for (let i = 0; i < ids.length; i += CHUNK) {
    const part = ids.slice(i, i + CHUNK)
    const { results } = await env.MEDIA_DB.prepare(`SELECT id FROM ${table} WHERE id IN (${part.map(() => '?').join(', ')})`)
      .bind(...part)
      .all<{ id: string }>()
    for (const r of results) present.add(r.id)
  }
  return refs.filter((r) => !present.has(r.id))
}

/** One issue per photo or PDF that is no longer stored; [] when all are there. `page`: the page `doc` belongs to, if it is one. */
export async function missingMediaIssues(env: Env, doc: unknown, page?: PageKey): Promise<Issue[]> {
  const issue = (r: MediaRef, text: string): Issue => ({ field: r.field, label: text, langs: [], text })
  const [photos, files] = await Promise.all([missing(env, 'media', mediaRefs(doc)), missing(env, 'files', refsOf(doc, isFile))])
  return [
    ...photos.map((r) => issue(r, `${photoName(r.field, page)} sudah dihapus dari Media, pilih lagi`)),
    ...files.map((r) => issue(r, `${fileName(r.field, page)} sudah tidak ada, unggah lagi`)),
  ]
}
