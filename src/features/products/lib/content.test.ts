import { describe, expect, it } from "vitest";
import { blankProduct } from "@cms/content";
import { productIssues } from "@cms/checklist";
import { PRODUCTS } from "../data/products";
import type { Product } from "../types";
import { fromContent, toContent } from "./content";

/** Without keys that are there but undefined. */
const plain = (p: Product) => JSON.parse(JSON.stringify(p));
const media = { "rock-melon-ab12cd": { w: 2400, h: 1600, c: "#aabbcc", s: [640, 1080, 1600, 2400] } };

describe("product content", () => {
  it("goes into the CMS and back without losing anything", () => {
    for (const p of PRODUCTS) expect(plain(fromContent(toContent(p), {})), p.slug).toEqual(plain(p));
  });
  it("can be published as it is", () => {
    for (const p of PRODUCTS) expect(productIssues(toContent(p)), p.slug).toEqual([]);
  });
  it("turns a library photo into addresses with its focal point", () => {
    const p = fromContent({ ...blankProduct(), slug: "x", photo: { id: "rock-melon-ab12cd", focus: { x: 20, y: 50 } } }, media);
    expect(p.image).toMatchObject({ src: "/media/rock-melon-ab12cd-1600.webp", thumb: "/media/rock-melon-ab12cd-640.webp", focus: "20% 50%" });
    expect((p.image as { srcSet: string }).srcSet).toContain("/media/rock-melon-ab12cd-2400.webp 2400w");
  });
  it("leaves out a photo whose file is gone, and everything that is empty", () => {
    const p = fromContent({ ...blankProduct(), slug: "x", photo: { id: "gone-000000", focus: { x: 50, y: 50 } } }, media);
    expect([p.image, p.cutout, p.wide, p.price, p.storageNote, p.packing[0].unitsPerBox, p.packing[0].grossWeightKg]).toEqual(Array(7).fill(undefined));
  });
});
