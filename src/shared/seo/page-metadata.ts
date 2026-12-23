import type { Metadata } from "next";
import { defaultLocale, locales, type Locale } from "@/shared/i18n/config";
import { SITE_NAME } from "@/shared/config/site";

const OG_LOCALE: Record<Locale, string> = { en: "en_US", id: "id_ID" };

/** "/en/about" for ("en", "about"), "/en" for ("en", ""). */
export const pagePath = (lang: Locale, page: string) => `/${lang}${page ? `/${page}` : ""}`;

type Paths = Partial<Record<Locale, string>>;

/** hreflang map for one page: every locale it exists in, plus x-default. */
export const languageAlternates = (page: string, paths: Paths = Object.fromEntries(locales.map((l) => [l, pagePath(l, page)]))) => ({
  ...paths,
  ...(paths[defaultLocale] ? { "x-default": paths[defaultLocale] } : {}),
});

type Input = {
  lang: Locale;
  page: string;
  title: string;
  description: string;
  /** Share image, a full address or a path under public/. */
  image?: string;
  /** Only for a page whose address differs per language, or that misses one (articles). */
  paths?: Paths;
  type?: "website" | "article";
};

/** Head tags every page needs: canonical, hreflang, Open Graph, Twitter card. Paths resolve against metadataBase (layout). */
export function pageMetadata({ lang, page, title, description, image, paths, type = "website" }: Input): Metadata {
  const url = pagePath(lang, page);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(page, paths) },
    openGraph: {
      type,
      siteName: SITE_NAME,
      title,
      description,
      url,
      images: image,
      locale: OG_LOCALE[lang],
      alternateLocale: locales.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
    },
    twitter: { card: "summary_large_image", title, description, images: image },
  };
}
