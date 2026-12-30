/*
 * The databases and buckets on Cloudflare for scripts/seed.mjs, with the few D1 and R2 calls seed-core.mjs makes.
 * Each call is a wrangler command, which talks to api.cloudflare.com. Wrangler's remote bindings would be faster but go
 * through *.workers.dev, an address some Indonesian networks block.
 */
import { execFile } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const admin = fileURLToPath(new URL('../..', import.meta.url))
const cli = join(admin, 'node_modules', 'wrangler', 'bin', 'wrangler.js')

/** A value as SQL text: wrangler cannot bind values. */
function literal(v) {
  if (v === null || v === undefined) return 'NULL'
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) throw new Error(`Bukan angka: ${v}`)
    return String(v)
  }
  const s = String(v)
  if (s.includes('\0')) throw new Error('Teks berisi karakter NUL.')
  return `'${s.replaceAll("'", "''")}'`
}

/** `?` and `?1` filled in; question marks inside quoted SQL text are left alone. */
export function inline(sql, values) {
  let next = 0
  const out = sql.replace(/'(?:[^']|'')*'|\?(\d*)/g, (part, n) => {
    if (part[0] === "'") return part
    const i = n ? Number(n) - 1 : next++
    if (i >= values.length) throw new Error(`Nilai ke-${i + 1} tidak ada: ${sql}`)
    return literal(values[i])
  })
  return out
}

/** The JSON wrangler ends with; for a file it prints its progress ("├ Checking...") before it, even with --json. */
export const answerOf = (said) => JSON.parse(said.slice(Math.max(0, said.search(/^\[/m))))

/** Longest command line kept safe on Windows (its limit is 32,767 characters); longer SQL goes through a file. */
const MAX_COMMAND = 20_000
/** D1's limit for one statement. */
const MAX_STATEMENT = 100_000

export async function cloudflareStores(config, { lanes = 6, run = wrangler } = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'bsl-seed-'))
  let files = 0
  const temp = async (content) => {
    const file = join(dir, `${++files}`)
    await writeFile(file, content)
    return file
  }

  // every call starts a wrangler: only a few at a time
  let busy = 0
  const waiting = []
  const call = async (args, tries = 1) => {
    if (busy >= lanes) await new Promise((go) => waiting.push(go))
    else busy++
    try {
      for (let t = 1; ; t++) {
        try {
          return await run(args)
        } catch (error) {
          if (t >= tries) throw error
          await new Promise((go) => setTimeout(go, 1500 * t))
        }
      }
    } finally {
      if (waiting.length) waiting.shift()()
      else busy--
    }
  }

  const database = (name) => {
    const execute = async (sql, tries) => {
      if (sql.length > MAX_COMMAND) return runFile([sql])
      const [answer] = answerOf(await call(['d1', 'execute', name, '--remote', '--yes', '--json', '--command', sql], tries))
      return answer
    }
    // one file is one transaction: a statement that fails undoes the ones before it
    const runFile = async (statements) => {
      const long = statements.find((s) => Buffer.byteLength(s) > MAX_STATEMENT)
      if (long) throw new Error(`Satu perintah SQL terlalu besar untuk D1 (${Buffer.byteLength(long)} byte): ${long.slice(0, 80)}...`)
      const file = await temp(`${statements.join(';\n')};\n`)
      return answerOf(await call(['d1', 'execute', name, '--remote', '--yes', '--json', '--file', file]))[0]
    }
    const statement = (sql, values = []) => ({
      bind: (...v) => statement(sql, v),
      text: () => inline(sql, values),
      // reading again is harmless; a write is never repeated
      all: () => execute(inline(sql, values), 3),
      first: async () => (await execute(inline(sql, values), 3)).results[0] ?? null,
      run: () => execute(inline(sql, values)),
    })
    return { prepare: (sql) => statement(sql), batch: (list) => runFile(list.map((s) => s.text())) }
  }

  const bucket = (name) => ({
    async put(key, bytes, { httpMetadata: { contentType, cacheControl } }) {
      const file = await temp(bytes)
      await call(['r2', 'object', 'put', `${name}/${key}`, '--remote', '--file', file, '--content-type', contentType, ...(cacheControl ? ['--cache-control', cacheControl] : [])], 3)
      await rm(file, { force: true })
    },
    async delete(keys) {
      await Promise.all([keys].flat().map((key) => call(['r2', 'object', 'delete', `${name}/${key}`, '--remote'], 3)))
    },
  })

  const db = (binding) => database(config.d1_databases.find((d) => d.binding === binding).database_name)
  const r2 = (binding) => bucket(config.r2_buckets.find((b) => b.binding === binding).bucket_name)
  return {
    stores: { CONTENT_DB: db('CONTENT_DB'), MEDIA_DB: db('MEDIA_DB'), MEDIA: r2('MEDIA'), ORIGINALS: r2('ORIGINALS') },
    close: () => rm(dir, { recursive: true, force: true }),
  }
}

function wrangler(args) {
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [cli, ...args], { cwd: admin, env: { ...process.env, WRANGLER_HIDE_BANNER: 'true', NO_COLOR: '1' }, maxBuffer: 64 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (!error) return resolve(stdout)
      const said = `${stdout}\n${stderr}`.split('\n').filter((l) => /error|failed|✘|"text"/i.test(l)).slice(0, 4).join('\n')
      reject(new Error(`wrangler ${args.slice(0, 3).join(' ')} gagal: ${said || error.message.slice(0, 300)}`))
    })
  })
}
