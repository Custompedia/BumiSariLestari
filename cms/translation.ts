import { PRODUCT_TEXT_MAX, type Tx } from './content'
import { fieldsOf, type PageKey } from './pages'

/*
 * Which English texts still have to follow the Indonesian ones, for "Terjemahkan otomatis" (admin worker/translate.ts).
 * A text waits when its English is empty, or when only its Indonesian changed since what the website shows now.
 */

export type TextPath = (string | number)[]
export interface PendingText {
  path: TextPath
  /** the Indonesian text to translate */
  id: string
  max: number
}

const isTx = (v: unknown): v is Tx => !!v && typeof v === 'object' && typeof (v as Tx).en === 'string' && typeof (v as Tx).id === 'string' && Object.keys(v).length === 2

const at = (doc: unknown, path: TextPath): unknown => path.reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string | number, unknown>)[k] : undefined), doc)

function textsOf(doc: unknown, path: TextPath = []): { path: TextPath; value: Tx }[] {
  if (isTx(doc)) return [{ path, value: doc }]
  if (Array.isArray(doc)) return doc.flatMap((v, i) => textsOf(v, [...path, i]))
  if (!doc || typeof doc !== 'object') return []
  return Object.entries(doc).flatMap(([k, v]) => textsOf(v, [...path, k]))
}

/** `live` is what the website shows (null = never published); `maxOf` the longest text a place takes, null to leave it out. */
export function pendingEnglish(doc: unknown, live: unknown, maxOf: (path: TextPath) => number | null): PendingText[] {
  return textsOf(doc).flatMap(({ path, value }) => {
    const max = maxOf(path)
    if (max === null || !value.id.trim()) return []
    const before = at(live, path)
    const behind = isTx(before) && before.id !== value.id && before.en === value.en
    return !value.en.trim() || behind ? [{ path, id: value.id, max }] : []
  })
}

/** The document with one English text filled in; unchanged when its Indonesian is no longer the one translated. */
export function withEnglish<T>(doc: T, { path, id }: Pick<PendingText, 'path' | 'id'>, en: string): T {
  const now = at(doc, path)
  if (!isTx(now) || now.id !== id) return doc
  const set = (o: unknown, [k, ...rest]: TextPath): unknown => {
    if (k === undefined) return { ...(o as Tx), en }
    if (Array.isArray(o)) return o.map((v, i) => (i === k ? set(v, rest) : v))
    return { ...(o as object), [k]: set((o as Record<string, unknown>)[k], rest) }
  }
  return set(doc, path) as T
}

export const productTextMax = (path: TextPath): number | null => PRODUCT_TEXT_MAX[path.at(-1) as keyof typeof PRODUCT_TEXT_MAX] ?? null

/** The same for a page; without the sections only an admin may change, for anyone else. */
export function pageTextMax(key: PageKey, isAdmin: boolean) {
  const max = new Map(fieldsOf(key).flatMap(({ field: f, adminOnly }) => (f.kind === 'text' && (isAdmin || !adminOnly) ? [[f.key, f.max] as const] : [])))
  return (path: TextPath): number | null => (path[0] === 'text' ? (max.get(String(path[1])) ?? null) : path[0] === 'certificates' ? 100 : null)
}
