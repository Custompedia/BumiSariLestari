import type { Category } from '../../../cms/content'
import { PAGES, type PageKey } from '../../../cms/pages'
import type { Kind } from './types'

/** Per module: its API path, its dashboard route, the words for it, and its page on the website. */
export const KINDS: Record<Kind, { api: string; route: string; noun: string; newLabel: string; site: (slug: string) => string }> = {
  product: { api: '/products', route: '/products', noun: 'Produk', newLabel: 'Tambah produk', site: (slug) => `/id/products/${slug}` },
}

/** Where a page is edited, and where it shows on the website. */
export const pageRoute = (key: PageKey) => (key === 'certificates' || key === 'site' ? `/${key}` : `/pages/${key}`)
export const sitePath = (key: PageKey) => `/id${PAGES[key].path && `/${PAGES[key].path}`}${key === 'certificates' ? '#certificates' : ''}`

/* The dashboard's own words for the fixed choices (the website's are in its dictionaries). */
export const CATEGORY_LABEL: Record<Category, string> = { fruits: 'Buah', vegetables: 'Sayur', tubers: 'Umbi' }

/** The groups of the photo library page and the photo picker (worker/media.ts, Use). */
export const MEDIA_GROUPS = ['Produk', 'Halaman']
