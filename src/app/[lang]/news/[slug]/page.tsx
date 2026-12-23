import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { hasLocale } from "@/shared/i18n/config";
import { getDictionary } from "@/shared/i18n/get-dictionary";
import { pageMetadata } from "@/shared/seo/page-metadata";
import { NewsDetailPage, getAllNews, getArticle, getMovedArticle } from "@/features/news";

/** Built ahead: the articles we know now. One published later is made on its first visit, without a new build. */
export async function generateStaticParams({ params }: { params: { lang: string } }) {
  const { lang } = params;
  return hasLocale(lang) ? (await getAllNews(lang)).map(({ slug }) => ({ slug })) : [];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/news/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const article = hasLocale(lang) ? await getArticle(slug, lang) : null;
  if (!hasLocale(lang) || !article) return {};
  return pageMetadata({ lang, page: `news/${slug}`, ...article.meta, paths: article.paths, type: "article" });
}

export default async function Page({ params }: PageProps<"/[lang]/news/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const article = await getArticle(slug, lang);
  if (!article) {
    const moved = await getMovedArticle(slug, lang);
    if (moved) permanentRedirect(moved);
    notFound();
  }
  return <NewsDetailPage article={article} lang={lang} t={await getDictionary(lang)} />;
}
