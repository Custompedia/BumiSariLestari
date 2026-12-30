/*
 * Replace one photo of a product from the command line; it is live at once, also where the website
 * shows the same photo elsewhere, and everything else stays as it is.
 *
 *   npm run photo -- <slug> <photo|cutout|wide> <file>              local database (what `npm run dev` uses)
 *   npm run photo -- <slug> <photo|cutout|wide> <file> --remote     the live website (after `npx wrangler login`)
 */
import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { loadCms } from './lib/bundle.mjs'
import { openStores } from './lib/open-stores.mjs'
import { PHOTO_FIELDS, replacePhoto } from './lib/photo-core.mjs'
import { publicPhotos } from './lib/photos.mjs'

const args = process.argv.slice(2)
const remote = args.includes('--remote')
const [slug, field, file, ...rest] = args.filter((a) => a !== '--remote')

try {
  if (!file || rest.length || file.startsWith('--')) throw new Error(`Cara pakai: npm run photo -- <slug produk> <${Object.keys(PHOTO_FIELDS).join('|')}> <berkas foto> [--remote]`)
  if (!remote && process.env.npm_config_remote === 'true') throw new Error('Tulis --remote setelah "--": npm run photo -- ... --remote')
  const [cms, bytes] = await Promise.all([loadCms(), readFile(file)])
  const { stores, close } = await openStores(remote)
  try {
    const done = await replacePhoto(stores, { slug, field, name: basename(file), bytes }, { cms, photos: publicPhotos })
    console.log(`${PHOTO_FIELDS[field]} ${slug} sudah diganti di ${remote ? 'website' : 'database lokal'} (${done.where.join(', ')}): ${done.before || '(kosong)'} -> ${done.id}`)
  } finally {
    await close()
  }
} catch (error) {
  console.error(`\n${error.message}`)
  process.exitCode = 1
}
