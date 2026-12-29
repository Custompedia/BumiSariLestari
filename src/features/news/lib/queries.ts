import { locales, type Locale } from "@/shared/i18n/config";
import { pick } from "@/shared/lib/localized";
import { NEWS } from "../data/news";
import type { NewsDetail, NewsTeaser } from "../types";
import { artikelFlowConfig, fetchArticle, fetchMoved, fetchPublished, type ArtikelFlowConfig } from "./artikel-flow";

const examples = (lang: Locale): NewsTeaser[] =>
  NEWS.map(({ title, excerpt, category, slug, date, cover, focus, featured, example }) => ({
    slug,
    date,
    cover,
    focus,
    title: pick(title, lang),
    excerpt: pick(excerpt, lang),
    category: pick(category, lang),
    featured,
    example,
  }));

function exampleArticle(slug: string, lang: Locale): NewsDetail | null {
  const teaser = examples(lang).find((a) => a.slug === slug);
  const body = NEWS.find((a) => a.slug === slug)?.body;
  if (!teaser || !body) return null;
  return {
    ...teaser,
    lede: teaser.excerpt,
    sections: [{ id: "article", level: 2, blocks: pick(body, lang).map((text) => ({ kind: "paragraph", text: [{ text }] })) }],
    sources: [],
    meta: { title: teaser.title, description: teaser.excerpt },
    paths: Object.fromEntries(locales.map((l) => [l, `/${l}/news/${slug}`])),
  };
}

/**
 * Reads from Artikel Flow once it is connected, `fallback` until then. When
 * Artikel Flow cannot be reached, a live site throws, so Next.js keeps serving
 * the last good page; a build or the dev server goes on with `nothing`.
 */
async function readFrom<T>(source: (config: ArtikelFlowConfig) => Promise<T>, fallback: () => T, nothing: T): Promise<T> {
  const config = artikelFlowConfig();
  if (!config) return fallback();
  try {
    return await source(config);
  } catch (error) {
    const live = process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
    if (live) throw error;
    console.error("Artikel Flow could not be read:", error instanceof Error ? error.message : error);
    return nothing;
  }
}

/** Every article in one language, newest first: from Artikel Flow, or the labelled examples. */
export const getAllNews = async (lang: Locale) =>
  (await readFrom((config) => fetchPublished(config, lang), () => examples(lang), [])).sort((a, b) => b.date.localeCompare(a.date));

/** The `count` most recent articles, newest first. */
export const getLatestNews = async (count: number, lang: Locale) => (await getAllNews(lang)).slice(0, count);

/** Newest articles other than `slug`, for "more news" under an article. */
export const getMoreNews = async (slug: string, count: number, lang: Locale) => (await getAllNews(lang)).filter((a) => a.slug !== slug).slice(0, count);

/** One article with its content; null when there is none under this slug. */
export const getArticle = (slug: string, lang: Locale) => readFrom<NewsDetail | null>((config) => fetchArticle(config, lang, slug), () => exampleArticle(slug, lang), null);

/** New address of an article that was moved, as a path. */
export const getMovedArticle = (slug: string, lang: Locale) => readFrom<string | null>((config) => fetchMoved(config, lang, slug), () => null, null);

/** "December 10, 2026" / "10 Desember 2026". */
export const newsDate = (date: string, lang: Locale) =>
  new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
