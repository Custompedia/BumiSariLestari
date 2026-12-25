import { inOrder, photoId, type MediaMeta } from "@cms/content";
import { isPageKey } from "@cms/pages";
import { readPreview, type PreviewRecord } from "@cms/preview";
import { asPage, asProduct } from "./shape";
import { NO_CMS, type Snapshot } from "./types";

/*
 * Reading the CMS's databases. Plain functions over the bindings, no Next.js, so the tests run them against SQLite
 * (admin/tests/test-website.mjs); pages use ./index.ts.
 *
 * Each visit reads one small value, meta.version, which changes on every Publish and take-down. The published content
 * itself is kept as one JSON copy per version in Cloudflare's cache, and in this isolate's memory. A second copy, under
 * a fixed address, is the last content that was read: what the site shows while the database does not answer.
 */

export type CmsDb = { CONTENT_DB: D1Database; MEDIA_DB: D1Database };
export type EdgeCache = { match(key: string): Promise<Response | undefined>; put(key: string, value: Response): Promise<void> };
export type ReadOptions = {
  cache?: EdgeCache;
  /** Keeps the Worker alive for work after the response (ctx.waitUntil). */
  waitUntil?: (work: Promise<unknown>) => void;
  timeout?: number;
};

/** Raise when the shape of Snapshot changes: a copy cached by an older deploy is then never read. */
const FORMAT = 2;
const TIMEOUT = 4000;
const DAY = 86400;
/** After a failure, how long this isolate leaves the database alone: visitors then do not wait for the timeout each. */
const PAUSE = 15_000;
const CACHE = "https://cms.bsl.internal/";
const LAST = `${CACHE}last?format=${FORMAT}`;

let memo: { key: string; snapshot: Snapshot } | undefined;
let pausedUntil = 0;

/** The content of a published copy; an unusable one is logged and skipped, so one bad row cannot take the page down. */
function parse<T>(json: string | null, what: string, as: (value: unknown) => T | null): T | null {
  if (!json) return null;
  let value: T | null = null;
  try {
    value = as(JSON.parse(json));
  } catch {}
  if (value === null) console.error(`CMS: ${what} is not usable, skipped`);
  return value;
}
const asNumbers = (v: unknown) => (Array.isArray(v) ? (v as number[]) : null);
const asWidths = (v: unknown) => (Array.isArray(v) && v.length ? (v as number[]) : null);

/** Every photo id the content uses. */
export function photoIds(...content: unknown[]): string[] {
  const ids = new Set<string>();
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      const id = photoId(v);
      if (id) ids.add(id);
      Object.values(v).forEach(walk);
    }
  };
  content.forEach(walk);
  return [...ids];
}

/** D1 allows 100 values per statement. */
const CHUNK = 90;

export async function readMedia(db: D1Database, ids: string[]): Promise<Record<string, MediaMeta>> {
  const parts = Array.from({ length: Math.ceil(ids.length / CHUNK) }, (_, i) => ids.slice(i * CHUNK, (i + 1) * CHUNK));
  const rows = await Promise.all(
    parts.map((part) =>
      db
        .prepare(`SELECT id, w, h, color, sizes FROM media WHERE id IN (${part.map(() => "?").join(", ")})`)
        .bind(...part)
        .all<{ id: string; w: number; h: number; color: string; sizes: string }>(),
    ),
  );
  return Object.fromEntries(rows.flatMap((r) => r.results).map((m) => [m.id, { w: m.w, h: m.h, c: m.color, s: parse(m.sizes, `media ${m.id}`, asWidths) ?? [m.w] }]));
}

async function readAll(db: CmsDb): Promise<Snapshot> {
  const [rows, order, saved] = await Promise.all([
    db.CONTENT_DB.prepare("SELECT id, slug, state, published FROM products ORDER BY id").all<{ id: number; slug: string; state: string; published: string | null }>(),
    db.CONTENT_DB.prepare("SELECT ids FROM catalogue_order WHERE kind = 'product'").first<{ ids: string }>(),
    db.CONTENT_DB.prepare("SELECT key, published FROM pages WHERE published IS NOT NULL").all<{ key: string; published: string }>(),
  ]);
  const live = rows.results.filter((r) => r.state === "published" && r.published);
  // never filled: the list that ships with the site stays
  const products = !rows.results.length
    ? null
    : inOrder(live, parse(order?.ids ?? null, "order of products", asNumbers) ?? [], (r) => r.id)
        .map((r) => parse(r.published, `product ${r.slug}`, asProduct))
        .filter((p) => p !== null);
  const pages: Snapshot["pages"] = {};
  for (const { key, published } of saved.results) {
    const page = isPageKey(key) && parse(published, `page ${key}`, asPage);
    if (page) pages[key as keyof Snapshot["pages"]] = page;
  }
  return { products, pages, media: await readMedia(db.MEDIA_DB, photoIds(products, pages)) };
}

async function cached(cache: EdgeCache | undefined, key: string): Promise<Snapshot | undefined> {
  const hit = await cache?.match(key).catch(() => undefined);
  return hit?.json().catch(() => undefined) as Promise<Snapshot | undefined>;
}

async function readLive(db: CmsDb, { cache, waitUntil }: ReadOptions): Promise<Snapshot> {
  // the version first: content read after it can only be newer, never older, than the version it is kept under
  const row = await db.CONTENT_DB.prepare("SELECT value FROM meta WHERE key = 'version'").first<{ value: string }>();
  if (!row) throw new Error("meta.version is missing");
  const key = `${CACHE}live?format=${FORMAT}&version=${encodeURIComponent(row.value)}`;
  if (memo?.key === key) return memo.snapshot;

  const snapshot = await cached(cache, key);
  if (snapshot) {
    memo = { key, snapshot };
    return snapshot;
  }
  const fresh = await readAll(db);
  memo = { key, snapshot: fresh };
  if (cache) {
    const body = JSON.stringify(fresh);
    const keep = (k: string, days: number) => cache.put(k, new Response(body, { headers: { "content-type": "application/json", "cache-control": `public, max-age=${days * DAY}` } })).catch(() => {});
    const stored = Promise.all([keep(key, 1), keep(LAST, 30)]);
    waitUntil?.(stored);
  }
  return fresh;
}

function within<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer within ${ms} ms`)), ms);
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

/**
 * What is live now. Never throws: while the database does not answer, the last content that was read, and nothing
 * from the CMS when there is none (or no database at all): the site then shows what ships with it.
 */
export async function readSnapshot(db: Partial<CmsDb> | null, options: ReadOptions = {}): Promise<Snapshot> {
  if (!db?.CONTENT_DB || !db.MEDIA_DB) {
    console.error("CMS: database not readable (the bindings are missing), showing the built-in content.");
    return NO_CMS;
  }
  if (Date.now() >= pausedUntil) {
    try {
      return await within(readLive(db as CmsDb, options), options.timeout ?? TIMEOUT);
    } catch (error) {
      pausedUntil = Date.now() + PAUSE;
      console.error("CMS: database not readable, showing the last content read.", error);
    }
  }
  return memo?.snapshot ?? (await within(cached(options.cache, LAST), 1000).catch(() => undefined)) ?? NO_CMS;
}

export type Preview = { kind: PreviewRecord["kind"]; ref: string; snapshot: Snapshot };

/**
 * The live content with one draft put in its place, for a Preview link; null when the link is unknown or past its
 * hour. Never cached.
 */
export async function readPreviewSnapshot(db: Partial<CmsDb> | null, token: string, live: Snapshot, timeout = TIMEOUT): Promise<Preview | null> {
  if (!db?.CONTENT_DB || !db.MEDIA_DB) return null;
  const { CONTENT_DB, MEDIA_DB } = db;
  const read = async (): Promise<Preview | null> => {
    const p = await readPreview(CONTENT_DB, token);
    if (!p) return null;
    const withPhotos = async (draft: unknown) => ({ ...live.media, ...(await readMedia(MEDIA_DB, photoIds(draft).filter((id) => !live.media[id]))) });
    if (p.kind === "page") {
      const page = isPageKey(p.ref) && asPage(p.content);
      if (!page) throw new Error(`the draft of page ${p.ref} is not usable`);
      return { kind: p.kind, ref: p.ref, snapshot: { ...live, pages: { ...live.pages, [p.ref]: page }, media: await withPhotos(page) } };
    }
    const draft = asProduct({ ...(p.content as object), slug: p.ref });
    if (!draft) throw new Error(`the draft of ${p.kind} ${p.ref} is not usable`);
    const items = live.products ?? [];
    // in the place of the live copy; a new one comes last
    const products = items.some((x) => x.slug === p.ref) ? items.map((x) => (x.slug === p.ref ? draft : x)) : [...items, draft];
    return { kind: p.kind, ref: p.ref, snapshot: { ...live, products, media: await withPhotos(draft) } };
  };
  try {
    return await within(read(), timeout);
  } catch (error) {
    console.error("CMS: preview not readable.", error);
    return null;
  }
}
