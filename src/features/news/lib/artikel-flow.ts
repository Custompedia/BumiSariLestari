import "server-only";
import { hasLocale as isLocale, type Locale } from "@/shared/i18n/config";
import type { NewsDetail, NewsTeaser } from "../types";
import { pathOf, toSections, type PublishedArticle } from "./article-content";

/**
 * Published articles from Artikel Flow (Custompedia Tech), Content API v2.
 * Server only: the read key must never reach the browser. Contract:
 * tech-platform-main/packages/contracts/src/cms-article-delivery.ts.
 */
const CONTRACT = "cms-article-content-api/v2";
/** Seconds before a page asks again; the API itself caches for 60. */
const REVALIDATE = 60;
const TIMEOUT_MS = 10_000;
/** 50 articles a page: a stop against an endless cursor, far above what this site will hold. */
const MAX_PAGES = 20;

export type ArtikelFlowConfig = { url: string; siteId: string; key: string };

export type Variant = { role: string; url: string; width: number; height: number; format: string };
export type Summary = {
  slug: string;
  title: string;
  excerpt: string;
  datePublished: string;
  ogImage: Variant;
  hero?: { alt?: string; variants: Variant[] };
  /** Website display settings: only sent for a site with a preview page (siteUsesWebsiteDisplay in Tech). */
  category?: { name: string } | null;
  featured?: boolean;
  featuredRank?: number | null;
};
type Redirect = { from: string; status: 301 | 410; to?: string };
type ListResponse = { contractVersion: string; items: Summary[]; nextCursor: string | null; redirects?: Redirect[] };
type ArticleResponse = { contractVersion: string; article: PublishedArticle };

/** The three variables Tech shows with a new read key. Null while the site is not connected yet. */
export function artikelFlowConfig(env: Record<string, string | undefined> = process.env): ArtikelFlowConfig | null {
  const { CMS_ARTICLES_API_URL: url, CMS_ARTICLES_SITE_ID: siteId, CMS_ARTICLES_READ_KEY: key } = env;
  if (url && siteId && key) return { url: url.replace(/\/+$/, ""), siteId, key };
  if (url || siteId || key) console.warn("Artikel Flow: set all three CMS_ARTICLES_* variables; showing the example articles.");
  return null;
}

/** The widest 16:9 WebP (up to 1600px), because the slider fills the screen, else the JPEG every article has. */
function coverOf({ hero, ogImage }: Summary) {
  const fits = (hero?.variants ?? [])
    .filter((v) => v.format === "webp" && Math.abs(v.width / v.height - 16 / 9) < 0.01)
    .sort((a, b) => b.width - a.width);
  return (fits[0] ?? ogImage).url;
}

const toTeaser = (item: Summary): NewsTeaser => ({
  slug: item.slug,
  // ISO with the site's own offset: the first ten characters are the local publication day.
  date: item.datePublished.slice(0, 10),
  cover: coverOf(item),
  title: item.title,
  excerpt: item.excerpt,
  category: item.category?.name,
  featured: item.featured ? (item.featuredRank ?? undefined) : undefined,
});

const get = (url: string, key: string): Promise<Response> =>
  fetch(url, { headers: { "x-cms-read-key": key }, next: { revalidate: REVALIDATE }, signal: AbortSignal.timeout(TIMEOUT_MS) });

async function read<T extends { contractVersion: string }>(res: Response) {
  if (!res.ok) throw new Error(`Artikel Flow answered ${res.status}`);
  const body = (await res.json()) as T;
  if (body.contractVersion !== CONTRACT) throw new Error(`Artikel Flow contract is ${body.contractVersion}, expected ${CONTRACT}`);
  return body;
}

const articlesUrl = ({ url, siteId }: ArtikelFlowConfig) => `${url}/v2/sites/${encodeURIComponent(siteId)}/articles`;

async function* pages(config: ArtikelFlowConfig, lang: Locale) {
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const query = new URLSearchParams({ locale: lang, ...(cursor ? { cursor } : {}) });
    const body: ListResponse = await read<ListResponse>(await get(`${articlesUrl(config)}?${query}`, config.key));
    yield body;
    cursor = body.nextCursor;
    if (!cursor) return;
  }
}

function toDetail(a: PublishedArticle): NewsDetail {
  const paths = Object.fromEntries(a.alternates.filter((x) => isLocale(x.locale)).map((x) => [x.locale, pathOf(x.url)]));
  return {
    ...toTeaser(a),
    lede: a.directAnswer || undefined,
    coverAlt: a.hero?.alt,
    sections: toSections(a),
    author: a.author ? { name: a.author.displayName, role: a.author.jobTitle || undefined } : undefined,
    reviewer: a.reviewer?.displayName,
    sources: a.sources.map(({ url, title, publisher }) => ({ url, title, publisher })),
    aiNote: a.aiUseNote && { text: a.aiUseNote.text, href: a.aiUseNote.policyUrl },
    meta: { title: a.metaTitle || a.title, description: a.metaDescription || a.excerpt, image: a.ogImage.url },
    jsonLd: a.jsonLd,
    paths,
  };
}

/** Every published article in one language. The API lists by slug, so callers sort. Throws when it cannot be read. */
export async function fetchPublished(config: ArtikelFlowConfig, lang: Locale): Promise<NewsTeaser[]> {
  const articles: NewsTeaser[] = [];
  for await (const body of pages(config, lang)) articles.push(...body.items.map(toTeaser));
  return articles;
}

/** One published article, or null when there is none under this slug (never published, or taken down). */
export async function fetchArticle(config: ArtikelFlowConfig, lang: Locale, slug: string): Promise<NewsDetail | null> {
  const res = await get(`${articlesUrl(config)}/${encodeURIComponent(slug)}?locale=${lang}`, config.key);
  if (res.status === 404 || res.status === 410) return null;
  return toDetail((await read<ArticleResponse>(res)).article);
}

/** Where a slug that no longer exists has moved to, as a path on this site. */
export async function fetchMoved(config: ArtikelFlowConfig, lang: Locale, slug: string): Promise<string | null> {
  const old = `/${lang}/news/${slug}`;
  for await (const { redirects = [] } of pages(config, lang)) {
    const hit = redirects.find((r) => pathOf(r.from) === old);
    if (hit) return hit.status === 301 && hit.to ? pathOf(hit.to) : null;
  }
  return null;
}
