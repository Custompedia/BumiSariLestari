import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPlatformProxy, unstable_readConfig } from 'wrangler'
import { cloudflareStores } from './cloudflare-stores.mjs'

const configPath = fileURLToPath(new URL('../../wrangler.jsonc', import.meta.url))
const BINDINGS = ['CONTENT_DB', 'MEDIA_DB', 'MEDIA', 'ORIGINALS']

/** The local stores, or Cloudflare's (the same calls either way). AUTH_DB is never opened. */
export async function openStores(remote) {
  const config = unstable_readConfig({ config: configPath }, { hideWarnings: true })
  const d1 = config.d1_databases.filter((d) => BINDINGS.includes(d.binding))
  const r2 = config.r2_buckets.filter((b) => BINDINGS.includes(b.binding))
  if (remote && d1.some((d) => !/^[0-9a-f-]{36}$/.test(d.database_id ?? '') || d.database_id.startsWith('00000000'))) throw new Error('ID database di admin/wrangler.jsonc masih sementara. Buat dulu database-nya di Cloudflare (README admin, bagian Di Cloudflare).')

  if (remote) return cloudflareStores(config)

  const dir = await mkdtemp(join(tmpdir(), 'bsl-seed-'))
  try {
    const file = join(dir, 'wrangler.json')
    await writeFile(
      file,
      JSON.stringify({
        name: 'bsl-seed',
        compatibility_date: config.compatibility_date,
        d1_databases: d1.map((d) => ({
          binding: d.binding,
          database_name: d.database_name,
          database_id: d.database_id,
          preview_database_id: d.preview_database_id,
        })),
        r2_buckets: r2.map((b) => ({ binding: b.binding, bucket_name: b.bucket_name })),
      }),
    )
    const proxy = await getPlatformProxy({
      configPath: file,
      persist: { path: fileURLToPath(new URL('../../../.wrangler/state/v3', import.meta.url)) },
      remoteBindings: false,
    })
    // what was written is written: trouble while closing is only a warning
    const close = async () => {
      for (const step of [() => proxy.dispose(), () => rm(dir, { recursive: true, force: true })]) await step().catch((e) => console.warn(`Penutupan: ${e.message}`))
    }
    return { stores: proxy.env, close }
  } catch (error) {
    await rm(dir, { recursive: true, force: true })
    throw error
  }
}
