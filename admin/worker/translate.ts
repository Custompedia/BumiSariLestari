import { Hono } from 'hono'
import type { AppEnv, Env } from './env'
import { translation } from './schemas'
import { firstError } from './validate'

/*
 * Indonesian to English for the texts of a form, by a model trained on Southeast Asian languages. The answer only fills
 * the form; a person still reads it and publishes. One that lost something it had to keep comes back as null.
 */

const MODEL = '@cf/aisingapore/gemma-sea-lion-v4-27b-it'

const PROMPT = `You translate website copy for PT Bumi Sari Lestari, an Indonesian exporter of fresh tropical fruit, vegetables and tubers. Translate each Indonesian text into natural, concise international English for overseas buyers.
Rules:
- Keep the meaning exactly. Never add claims, numbers or details.
- Capitalise as in normal English: sentences start with a capital letter, and so do names of places and people.
- Keep numbers, units, line breaks and anything in {braces} as they are. Put ~ marks around the matching words.
- Write short texts such as titles, labels and buttons just as short.
- If a text is already English, return it unchanged.
Answer only with a JSON object that has the same keys, with the translated texts as values.`

const tokens = (s: string) => (s.match(/\{[^}]*\}/g) ?? []).sort().join()
const count = (s: string, mark: string) => s.split(mark).length - 1

/** The model's text as it can go in the form, or null. */
export function usable(en: unknown, id: string, max: number): string | null {
  if (typeof en !== 'string') return null
  let out = en.replace(/\r/g, '').trim()
  if (!id.includes('\n')) out = out.replace(/\s*\n\s*/g, ' ')
  if (!id.includes('~')) out = out.replaceAll('~', '')
  if (!out || out.length > max || tokens(out) !== tokens(id) || count(out, '~') % 2) return null
  return out
}

/** The answer as an object, whichever way the model wraps it. */
function answer(result: unknown): Record<string, unknown> {
  const r = result as { response?: unknown; choices?: { message?: { content?: unknown } }[] } | null
  const said = r?.choices?.[0]?.message?.content ?? r?.response
  if (said && typeof said === 'object') return said as Record<string, unknown>
  const text = String(said ?? '')
  try {
    return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) as Record<string, unknown>
  } catch {
    return {}
  }
}

/** The product names used in these texts, as the catalogue spells them in English. */
async function names(env: Env, all: string): Promise<string> {
  const { results } = await env.CONTENT_DB.prepare("SELECT json_extract(draft, '$.name.id') AS id, json_extract(draft, '$.name.en') AS en FROM products WHERE state != 'trashed'").all<{ id: string; en: string }>()
  const text = all.toLowerCase()
  const used = results.filter((n) => n.id?.trim() && n.en?.trim() && text.includes(n.id.trim().toLowerCase()))
  return used.length ? `\nProduct names: ${used.map((n) => `${n.id.trim()} = ${n.en.trim()}`).join('; ')}. Inside a sentence write them in lower case.` : ''
}

export const translateApi = new Hono<AppEnv>()

translateApi.post('/', async (c) => {
  const p = translation.safeParse(await c.req.json().catch(() => null))
  if (!p.success) return c.json({ error: 'invalid', message: firstError(p.error) }, 400)
  if (!c.env.AI) return c.json({ error: 'unavailable', message: 'Terjemahan otomatis belum dipasang di sini. Isi bahasa Inggrisnya sendiri dulu.' }, 503)
  const { texts } = p.data
  const all = texts.map((t) => t.text).join('\n')
  const keys = texts.map((_, i) => String(i + 1))
  try {
    const result = await c.env.AI.run(MODEL, {
      messages: [
        { role: 'system', content: PROMPT + (await names(c.env, all)) },
        { role: 'user', content: JSON.stringify(Object.fromEntries(texts.map((t, i) => [keys[i], t.text]))) },
      ],
      temperature: 0.2,
      max_tokens: Math.min(6000, 400 + all.length),
      response_format: { type: 'json_schema', json_schema: { type: 'object', properties: Object.fromEntries(keys.map((k) => [k, { type: 'string' }])), required: keys } },
    })
    const said = answer(result)
    return c.json({ texts: texts.map((t, i) => usable(said[keys[i]], t.text, t.max)) })
  } catch (e) {
    console.error(e)
    // the free allocation of the day is used up (Workers AI error 4006 / 3036)
    if (/\b(4006|3036)\b|daily free allocation/i.test(String((e as Error)?.message ?? e))) return c.json({ error: 'quota', message: 'Jatah terjemahan otomatis hari ini sudah habis. Coba lagi besok, atau isi sendiri.' }, 429)
    return c.json({ error: 'busy', message: 'Terjemahan otomatis sedang sibuk. Coba lagi sebentar lagi, atau isi sendiri.' }, 502)
  }
})
