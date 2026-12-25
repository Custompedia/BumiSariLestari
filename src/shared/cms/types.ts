import type { MediaMeta, ProductContent } from "@cms/content";
import type { PageDoc, PageKey } from "@cms/pages";

/** Everything the website shows from the CMS: the published copies only. */
export type Snapshot = {
  /**
   * The products that are live, in the order set in the dashboard. Null when the CMS has nothing to say about them
   * (no database, or one that was never filled): the website then shows the list that ships with it.
   */
  products: ProductContent[] | null;
  /** The pages that were published; one that never was keeps the texts and photos that ship with the site. */
  pages: Partial<Record<PageKey, PageDoc>>;
  /** Size, colour and widths of every library photo the content uses, by media id. */
  media: Record<string, MediaMeta>;
};

export const NO_CMS: Snapshot = { products: null, pages: {}, media: {} };
