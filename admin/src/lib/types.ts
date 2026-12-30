import type { Category, RecordState } from '../../../cms/content'
import type { PageDoc, PageKey } from '../../../cms/pages'

export type Kind = 'product'

/** GET /api/products: one row of the list. */
export interface ListItem {
  id: number
  slug: string
  state: RecordState
  /** the Indonesian name */
  title: string
  dirty: number
  updated_by: string | null
  updated_at: string
  published_at: string | null
  ever_published: number
  category: Category
  /** media ids, '' for none */
  poster: string | null
  cutout: string | null
  featured: number | null
  priority: 1 | 2
  unconfirmed: number | null
  /** the price as JSON (ProductContent['price']) */
  price: string | null
  /** how many harvest months are chosen */
  months: number | null
  /** 1 when every packing has its gross weight */
  weighed: number
}

/** GET /api/products/:id */
export interface ContentRecord<T> {
  id: number
  slug: string
  state: RecordState
  dirty: number
  created_by: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  published_at: string | null
  draft: T
  published: T | null
}

/** GET /api/pages: the pages that were saved at least once. */
export interface PageRow {
  key: PageKey
  dirty: number
  updated_by: string | null
  updated_at: string
  published_at: string | null
  ever_published: number
}

/** GET /api/pages/:key */
export interface PageRecord {
  key: PageKey
  /** false until the first save */
  saved: boolean
  draft: PageDoc
  /** what the website shows; null until the first publish */
  live: PageDoc | null
  published: boolean
  dirty: boolean
  updated_by: string | null
  updated_at: string | null
  published_at: string | null
}

/** GET /api/products/:id/versions, /api/pages/:key/versions: what went live, newest first. */
export interface Version {
  id: number
  /** null for what was live before versions were kept */
  by: string | null
  at: string
  live: boolean
  /** the names of what it changed; empty for the oldest one */
  changes: string[]
}

/** GET /api/media: one photo in the library, with where it is used. */
export interface MediaItem {
  id: string
  filename: string
  w: number
  h: number
  color: string
  sizes: number[]
  bytes: number
  original_bytes: number
  created_by: string | null
  created_at: string
  usedIn: { title: string; group: string; kind: Kind | 'page' }[]
}

/** How many records stand where; `changed` = live with changes not yet published. */
export type Counts = { [k in RecordState]: number } & { changed: number }

/** GET /api/storage */
export interface Storage {
  databases: { name: string; bytes: number; limit: number }[]
  buckets: { name: string; bytes: number; objects: number }[]
  products: Counts
  /** photos in the library */
  photos: number
  /** bytes the total is measured against (R2's free 10 GB) */
  quota: number
}
