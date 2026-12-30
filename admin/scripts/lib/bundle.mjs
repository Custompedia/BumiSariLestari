/*
 * The TypeScript the seed needs, bundled into one module: the products and pages that ship with the website, the Worker's own
 * schemas and version bump, and the Publish checklists.
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../../../', import.meta.url))

/** The website's own aliases (its tsconfig.json). */
export const siteAlias = { '@': join(root, 'src'), '@cms': join(root, 'cms') }

export async function loadCms() {
  const out = await build({
    stdin: {
      resolveDir: fileURLToPath(new URL('../../', import.meta.url)),
      contents: `
        export { PRODUCTS } from '@/features/products/data/products';
        export { toContent, fromContent } from '@/features/products/lib/content';
        export { builtInPages } from '@/features/cms/builtin-pages';
        export { photoIds, readSnapshot } from '@/shared/cms/read';
        export * as schemas from './worker/schemas.ts';
        export { bumpVersion } from './worker/version.ts';
        export { keepVersion } from './worker/versions.ts';
        export * as checklist from '@cms/checklist';
        export { PAGE_KEYS, PAGES, pageIssues } from '@cms/pages';
      `,
      loader: 'ts',
    },
    alias: siteAlias,
    bundle: true,
    platform: 'node',
    format: 'esm',
    write: false,
    logLevel: 'error',
  })
  const dir = await mkdtemp(join(tmpdir(), 'bsl-seed-'))
  try {
    const file = join(dir, 'cms.mjs')
    await writeFile(file, out.outputFiles[0].contents)
    return await import(pathToFileURL(file).href)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}
