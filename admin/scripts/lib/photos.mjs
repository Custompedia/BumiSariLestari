/*
 * The website's own photos (public/) in the sizes the dashboard makes of an upload (admin/src/lib/image.ts): never
 * enlarged, WebP at MEDIA_WIDTHS below its own width plus that width itself, and the dominant colour. sharp comes from
 * the website's packages.
 */
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const site = fileURLToPath(new URL('../../../', import.meta.url))
const sharp = createRequire(join(site, 'package.json'))('sharp')

const WIDTHS = [640, 1080, 1600, 2400] // MEDIA_WIDTHS in cms/content.ts; test-seed.mjs keeps them the same
const MAX_SIDE = 3600
const QUALITY = 80

export const publicPhotos = {
  read: (path) => readFile(join(site, 'public', path)),

  async resize(bytes) {
    const upright = sharp(bytes).rotate()
    const { width, height } = await upright.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info)
    const scale = Math.min(1, WIDTHS.at(-1) / width, MAX_SIDE / height)
    const w = Math.round(width * scale)
    const h = Math.round(height * scale)
    const sizes = [...WIDTHS.filter((x) => x < w), w]
    const variants = await Promise.all(
      sizes.map(async (size) => ({ w: size, bytes: await upright.clone().resize(size, Math.round((h * size) / w), { fit: 'fill' }).webp({ quality: QUALITY }).toBuffer() })),
    )
    const tiny = await upright.clone().flatten({ background: '#fff' }).toColourspace('srgb').resize(24, 24, { fit: 'fill' }).raw().toBuffer()
    const sum = [0, 0, 0]
    for (let i = 0; i < tiny.length; i++) sum[i % 3] += tiny[i]
    const color = '#' + sum.map((v) => Math.round(v / (tiny.length / 3)).toString(16).padStart(2, '0')).join('')
    return { w, h, color, variants }
  },
}
