import type { NewsTeaser } from "../types";

/** Flagship stories at the top: one on the cover and up to four in the row below it. */
const FLAGSHIP = 5;
/** With fewer other articles than this, none of them gets a screen of its own. */
const FEATURE_FROM = 3;

/**
 * Gives every article one place on the news page. `articles` come newest first.
 * The ones under "Artikel pilihan" on Artikel Flow (our flagship products) open
 * the page in their chosen order; without any, the newest article is the cover.
 */
export function arrangeNews(articles: readonly NewsTeaser[]) {
  const chosen = articles
    .filter((a) => a.featured !== undefined)
    .sort((a, b) => a.featured! - b.featured!)
    .slice(0, FLAGSHIP);
  const [cover, ...flagship] = chosen.length ? chosen : articles.slice(0, 1);
  const others = articles.filter((a) => a !== cover && !flagship.includes(a));
  const [feature, ...rest] = others.length >= FEATURE_FROM ? others : [undefined, ...others];
  return { cover, flagship, feature, latest: rest as NewsTeaser[] };
}
