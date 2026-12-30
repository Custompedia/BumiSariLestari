import { useCallback, useMemo, useRef, useState } from 'react'
import type { Lang } from '../../../cms/content'
import { pendingEnglish, withEnglish, type TextPath } from '../../../cms/translation'
import { useToasts } from '../components/Toaster'
import { api, type ApiError } from './api'

/** texts per request (worker/schemas.ts) */
const BATCH = 20

export interface Translate {
  /** how many English texts still have to follow the Indonesian ones */
  count: number
  busy: boolean
  run: () => Promise<void>
}

/**
 * "Terjemahkan otomatis" for a form: the English texts that are empty or behind (cms/translation.ts) are filled in the
 * form, and the form turns to English so they can be read. Nothing is saved or published by it.
 */
export function useTranslate<T>({ doc, live, maxOf, update, setLang }: { doc: T | null; live: unknown; maxOf: (path: TextPath) => number | null; update: (fn: (d: T) => T) => void; setLang: (l: Lang) => void }): Translate {
  const toasts = useToasts()
  const [busy, setBusy] = useState(false)
  // an English text that comes out the same as before is still up to date: remember what was translated
  const [done, setDone] = useState<Record<string, string>>({})
  const pending = useMemo(() => (doc ? pendingEnglish(doc, live, maxOf).filter((p) => done[JSON.stringify(p.path)] !== p.id) : []), [doc, live, maxOf, done])
  const now = useRef({ pending, busy: false })
  now.current.pending = pending

  const run = useCallback(async () => {
    const todo = now.current.pending
    if (!todo.length || now.current.busy) return
    now.current.busy = true
    setBusy(true)
    let filled = 0
    let failed: string | null = null
    try {
      for (let i = 0; i < todo.length; i += BATCH) {
        const part = todo.slice(i, i + BATCH)
        const { texts } = await api<{ texts: (string | null)[] }>('/translate', { body: { texts: part.map((p) => ({ text: p.id, max: p.max })) } })
        const ready = part.flatMap((p, j) => (texts[j] ? [{ p, en: texts[j] }] : []))
        if (!ready.length) continue
        filled += ready.length
        update((d) => ready.reduce((x, { p, en }) => withEnglish(x, p, en), d))
        setDone((x) => ({ ...x, ...Object.fromEntries(ready.map(({ p }) => [JSON.stringify(p.path), p.id])) }))
      }
    } catch (e) {
      failed = (e as ApiError).message
    }
    now.current.busy = false
    setBusy(false)
    if (filled) setLang('en')
    const left = todo.length - filled
    if (failed) toasts.add({ title: filled ? `Baru ${filled} dari ${todo.length} teks yang diterjemahkan` : 'Belum bisa diterjemahkan', description: failed, variant: 'error' })
    else if (left) toasts.add({ title: filled ? `${filled} teks diterjemahkan` : 'Belum bisa diterjemahkan', description: `${left} teks perlu diisi sendiri di Bahasa Inggris.`, variant: 'error' })
    else toasts.add({ title: `${filled} teks diterjemahkan`, description: 'Baca dulu hasilnya sebelum ditayangkan.', variant: 'success' })
  }, [setLang, toasts, update])

  return useMemo(() => ({ count: pending.length, busy, run }), [pending.length, busy, run])
}
