import type { Locale } from "@/shared/i18n/config";
import type { L10n } from "@/shared/lib/localized";

/** What a news card shows, in one language. */
export type NewsTeaser = {
  slug: string;
  /** Publication date, YYYY-MM-DD. */
  date: string;
  /** Photo under public/img, or the article's image on Artikel Flow. */
  cover: string;
  /** Part of the photo to keep in view when it is cropped (CSS object-position). */
  focus?: string;
  title: string;
  excerpt: string;
  /** Topic shown on the card, e.g. "Shipping". Articles without one show only the date. */
  category?: string;
  /** Place in "Artikel pilihan" on Artikel Flow, 1 first; missing for other articles. */
  featured?: number;
  /** Sample article, shown until Artikel Flow is connected. */
  example?: boolean;
};

/** A run of text; with `href` it is a link. */
export type NewsText = { text: string; href?: string; nofollow?: boolean };

export type NewsBlock =
  | { kind: "paragraph"; text: NewsText[] }
  | { kind: "list"; ordered: boolean; items: NewsText[][] }
  | { kind: "table"; caption: string; header: string[]; rows: string[][] }
  | { kind: "quote"; text: string; by?: string }
  | { kind: "callout"; tone: "NOTE" | "TIP" | "WARNING"; text: NewsText[] }
  | { kind: "image"; src: string; srcSet?: string; width: number; height: number; alt: string; caption?: string }
  | { kind: "cta"; label: string; href: string; nofollow?: boolean };

export type NewsSection = { id: string; heading?: string; level: 2 | 3; blocks: NewsBlock[] };

/** Everything the article page shows, in one language. */
export type NewsDetail = NewsTeaser & {
  /** Opening paragraph in large type. */
  lede?: string;
  coverAlt?: string;
  sections: NewsSection[];
  author?: { name: string; role?: string };
  reviewer?: string;
  sources: { url: string; title: string; publisher: string }[];
  aiNote?: { text: string; href?: string };
  meta: { title: string; description: string; image?: string };
  /** Structured data made by Artikel Flow. */
  jsonLd?: unknown;
  /** Path of the same article per language; a missing language has no translation. */
  paths: Partial<Record<Locale, string>>;
};

/** An example article (data/news.ts). */
export type NewsArticle = {
  slug: string;
  /** Publication date, YYYY-MM-DD. */
  date: string;
  /** Photo under public/img. */
  cover: string;
  /** Part of the photo to keep in view when it is cropped (CSS object-position). */
  focus?: string;
  title: L10n;
  excerpt: L10n;
  category: L10n;
  featured?: number;
  /** Paragraphs for the article page. */
  body: L10n<readonly string[]>;
  /** Sample text until the client sends real articles (spec §11 item 11). */
  example?: boolean;
};
