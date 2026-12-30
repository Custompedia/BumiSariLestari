import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import type { Lang } from '../../../cms/content'
import { reveal } from './reveal'

/** `?isi=<field>` in the address: once the form is there, go to that field. Then the address is cleaned. */
export function useOpenField(ready: boolean, lang: Lang, setLang: (l: Lang) => void) {
  const [params, setParams] = useSearchParams()
  const field = params.get('isi')
  const done = useRef<string | null>(null)
  useEffect(() => {
    if (!field) done.current = null
    if (!ready || !field || done.current === field) return
    done.current = field
    reveal({ field, label: '', langs: [] }, lang, setLang, 350)
    setParams((p) => (p.delete('isi'), p), { replace: true })
  }, [ready, field, lang, setLang, setParams])
}
