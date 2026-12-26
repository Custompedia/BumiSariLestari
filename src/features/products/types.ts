import type { L10n } from "@/shared/lib/localized";
import type { ImageSource } from "@/shared/ui/image-source";

export const CATEGORIES = ["fruits", "vegetables", "tubers"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Lowest and highest value; the same number twice when there is only one. */
export type Range = readonly [min: number, max: number];

/** One packing option (spec §6: net and gross weight, units per box). */
export type Packing = {
  /** "10 kg box" */
  label: L10n;
  netWeightKg: Range;
  /** Leave out until the client sends it. */
  grossWeightKg?: number;
  /** "4–5 pcs" */
  unitsPerBox?: L10n;
};

/** Indicative price (spec §6a item 3). The final price always comes with the quotation. */
export type Price = {
  currency: "USD";
  incoterm: "FOB" | "CIF";
  min: number;
  /** Upper end of a range; leave out for "from USD 1.20". */
  max?: number;
  unit: "kg" | "box";
};

export type Product = {
  slug: string;
  category: Category;
  /** Shown in Home "The Harvest". */
  featured: boolean;
  /** The client's own ranking; 1 with a `cutout` can be on the wheel at the top of the Products page. */
  priority: 1 | 2;
  /** Leave out when there is no photo of this product yet; the pages then show the `cutout`. */
  image?: ImageSource;
  /** The product without its background (PNG), for the wheel and the cards of the Products page. */
  cutout?: ImageSource;
  /** Large version for full-screen use (Home "The Harvest"); `focus` is the point to keep in view (CSS object-position). */
  wide?: { src: ImageSource; focus: string };
  name: L10n;
  summary: L10n;
  /** Weight or count a buyer grades by: "9–14 pcs per kg". */
  size: L10n;
  packing: readonly Packing[];
  /** Storage temperature in °C. */
  storageC: Range;
  /** Anything to add to it: "9°C in the container". */
  storageNote?: L10n;
  /** Days in cold storage at that temperature. */
  shelfLifeDays: number;
  /** Leave out to show "Price on request". */
  price?: Price;
  /** Months (1–12) the product is available; empty until the client confirms them. */
  harvestMonths: readonly number[];
  /** Something in the client's sheet is missing or contradicts itself; shows the "to be confirmed" label. */
  placeholder?: boolean;
};
