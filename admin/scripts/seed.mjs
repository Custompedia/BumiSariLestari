/*
 * Data awal: moves what the website shows without the CMS into the CMS as published content, with its photos: the
 * products (src/features/products/data/products.ts) and the texts and photos of the pages
 * (src/features/cms/builtin-pages.ts). The website then looks the same the moment it reads from there.
 *
 *   npm run seed                    local database and buckets (../.wrangler/state, what `npm run dev` uses)
 *   npm run seed -- --dry-run       check the content and count what the database holds; writes nothing
 *   npm run seed -- --reset         local only: empty the content and photos first (the accounts stay)
 *   npm run seed -- --remote        the databases and buckets on Cloudflare (after `npx wrangler login`)
 *
 * It writes only what is not there yet (the products when there is none, and each page never saved), and refuses a
 * database that has everything. Ctrl+C stops it and removes the files it wrote.
 */
import { loadCms } from './lib/bundle.mjs'
import { openStores } from './lib/open-stores.mjs'
import { publicPhotos } from './lib/photos.mjs'
import { counts, prepare, reset, say, seed } from './lib/seed-core.mjs'

const FLAGS = ['--remote', '--reset', '--dry-run']
const args = process.argv.slice(2)
const [remote, wipe, dry] = FLAGS.map((f) => args.includes(f))

const where = remote ? 'Cloudflare' : 'lokal'

async function main() {
  const unknown = args.filter((a) => !FLAGS.includes(a))
  if (unknown.length) throw new Error(`Pilihan tidak dikenal: ${unknown.join(', ')}. Yang ada: ${FLAGS.join(', ')}.`)
  // `npm run seed --remote` without the extra `--`: npm keeps the flag to itself
  const swallowed = FLAGS.filter((f) => !args.includes(f) && process.env[`npm_config_${f.slice(2).replace('-', '_')}`] === 'true')
  if (swallowed.length) throw new Error(`Pilihan harus ditulis setelah "--": npm run seed -- ${swallowed.join(' ')}`)
  if (remote && wipe) throw new Error('--reset hanya untuk database lokal, tidak bisa bersama --remote.')

  const cms = await loadCms()
  const prepared = await prepare(cms, publicPhotos)
  console.log(`Data awal lolos pemeriksaan: ${say({ products: prepared.products.length, pages: prepared.pages.length, media: prepared.photos.length })}.`)

  const { stores, close } = await openStores(remote)
  try {
    const before = await counts(stores).catch((cause) => {
      throw new Error(`Tabel di database ${where} tidak terbaca. Jalankan dulu npm run db:migrate:${remote ? 'remote' : 'local'}.`, { cause })
    })
    console.log(`Isi database ${where} sekarang: ${say(before)}.`)
    if (dry) return
    if (wipe) {
      await reset(stores, { cms })
      console.log('Konten dan foto lokal dikosongkan. Akun tidak disentuh.')
    }
    const stop = new AbortController()
    process.once('SIGINT', () => {
      console.log('\nBerhenti, membersihkan foto yang sudah ditulis...')
      stop.abort(new Error('Dihentikan.'))
    })
    const after = await seed(stores, prepared, { cms, photos: publicPhotos, log: console.log, signal: stop.signal, settle: remote ? 5000 : 0 })
    console.log(`Selesai. Isi database ${where}: ${say(after)}. Yang baru diisi langsung tayang.`)
  } finally {
    await close()
  }
}

try {
  await main()
} catch (error) {
  console.error(`\n${error.message}`)
  if (error.cause) console.error(error.cause)
  if (/sudah berisi/.test(error.message) && !remote) console.error('Untuk mengosongkan konten lokal lalu mengisi ulang: npm run seed -- --reset')
  process.exitCode = 1
}
