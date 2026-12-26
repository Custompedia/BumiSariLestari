import { describe, expect, it } from "vitest";
import manifest from "@/shared/ui/image-manifest.json";
import { PRODUCTS } from "../data/products";
import { CATEGORIES, type Product } from "../types";
import { boxWeights, getAllProducts, getFeaturedProducts, getFlagshipProducts, getProduct, getProductsByCategory, getRelatedProducts, productSpec, rangeText, seasonText } from "./queries";

describe("product data", () => {
  it("has unique slugs", async () => {
    const slugs = (await getAllProducts()).map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
  it("has at least one packing option per product", () => {
    for (const p of PRODUCTS) expect(p.packing.length, p.slug).toBeGreaterThan(0);
  });
  it("never has a gross weight below the net weight", () => {
    for (const p of PRODUCTS) for (const k of p.packing) expect(k.grossWeightKg ?? Infinity, p.slug).toBeGreaterThanOrEqual(k.netWeightKg[1]);
  });
  it("writes every range from low to high", () => {
    for (const p of PRODUCTS) for (const [min, max] of [p.storageC, ...p.packing.map((k) => k.netWeightKg)]) expect(min, p.slug).toBeLessThanOrEqual(max);
  });
  it("only points at photos that exist", () => {
    for (const p of PRODUCTS) for (const src of [p.image, p.cutout, p.wide?.src]) if (src) expect(manifest, p.slug).toHaveProperty([src as string]);
  });
  it("has a large photo for every featured product", () => {
    for (const p of PRODUCTS) if (p.featured) expect(p.wide, p.slug).toBeDefined();
  });
});

describe("queries", () => {
  it("returns featured products in data order", async () => {
    expect((await getFeaturedProducts()).map((p) => p.slug)).toEqual(PRODUCTS.filter((p) => p.featured).map((p) => p.slug));
  });
  it("puts first-priority products with a cut-out on the wheel, three of each category in turn", async () => {
    const wheel = await getFlagshipProducts();
    expect(wheel[0].slug).toBe("rock-melon");
    expect(wheel.map((p) => p.category)).toEqual(Array(3).fill(["fruits", "tubers", "vegetables"]).flat());
    expect(wheel.every((p) => p.priority === 1 && p.cutout)).toBe(true);
    expect(new Set(wheel.map((p) => p.slug)).size).toBe(9);
  });
  it("lists the box weights of a category once, lightest first", async () => {
    expect(boxWeights(await getProductsByCategory("fruits"), "en")).toEqual(["10", "15", "16"]);
    expect(boxWeights(await getProductsByCategory("tubers"), "en")).toEqual(["9–10", "10"]);
  });
  it("filters by category", async () => {
    const tubers = await getProductsByCategory("tubers");
    expect(tubers.length).toBeGreaterThan(0);
    expect(tubers.every((p) => p.category === "tubers")).toBe(true);
  });
  it("finds a product by slug", async () => {
    expect((await getProduct("purple-sweet-potato"))?.name.en).toBe("Purple Sweet Potato");
    expect(await getProduct("durian")).toBeUndefined();
  });
  it("has products in every category", async () => {
    for (const c of CATEGORIES) expect((await getProductsByCategory(c)).length, c).toBeGreaterThan(0);
  });
});

describe("getRelatedProducts", () => {
  it("suggests the same category, never the product itself", async () => {
    const related = await getRelatedProducts({ slug: "purple-sweet-potato", category: "tubers" }, 2);
    expect(related.map((p) => p.category)).toEqual(["tubers", "tubers"]);
    expect(related.map((p) => p.slug)).not.toContain("purple-sweet-potato");
  });
  it("puts products with a photo first within the category", async () => {
    const related = await getRelatedProducts({ slug: "cabbage", category: "vegetables" }, 4);
    expect(related[0].cutout ?? related[0].image).toBeDefined();
    expect(related.every((p) => p.category === "vegetables")).toBe(true);
  });
});

describe("rangeText", () => {
  it("writes one number or a range in the page language", () => {
    expect([rangeText([15, 15], "en"), rangeText([9, 10], "en"), rangeText([0.5, 0.5], "id")]).toEqual(["15", "9–10", "0,5"]);
  });
});

describe("seasonText", () => {
  it("says year-round for all twelve months", () => {
    expect(seasonText([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "en", "Year-round")).toBe("Year-round");
  });
  it("shows a contiguous range", () => {
    expect(seasonText([3, 4, 5, 6], "en", "Year-round")).toBe("Mar–Jun");
  });
  it("wraps across the new year", () => {
    expect(seasonText([11, 12, 1, 2], "en", "Year-round")).toBe("Nov–Feb");
  });
  it("lists months that are not one range", () => {
    expect(seasonText([1, 3], "en", "Year-round")).toBe("Jan, Mar");
  });
  it("shows a single month", () => {
    expect(seasonText([8], "id", "Sepanjang tahun")).toBe("Agu");
  });
  it("is empty without months", () => {
    expect(seasonText([], "en", "Year-round")).toBe("");
  });
});

describe("productSpec", () => {
  it("joins the first packing label and the season", () => {
    const p = { packing: [{ label: { en: "10 kg carton", id: "Karton 10 kg" } }], harvestMonths: [3, 4] } as unknown as Product;
    expect(productSpec(p, "en", "Year-round")).toBe("10 kg carton · Mar–Apr");
  });
  it("leaves the season out while it is unknown", () => {
    const p = { packing: [{ label: { en: "10 kg box", id: "Boks 10 kg" } }], harvestMonths: [] } as unknown as Product;
    expect(productSpec(p, "id", "Sepanjang tahun")).toBe("Boks 10 kg");
  });
});
