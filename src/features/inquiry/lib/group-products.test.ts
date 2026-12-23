import { describe, expect, it } from "vitest";
import { groupProducts } from "./group-products";

describe("groupProducts", () => {
  it("keeps the order of groups and products, even when a group is split up", () => {
    const [a, b, c] = [
      { slug: "salak", group: "Fruits" },
      { slug: "chayote", group: "Vegetables" },
      { slug: "avocado", group: "Fruits" },
    ];
    expect(groupProducts([a, b, c])).toEqual([
      ["Fruits", [a, c]],
      ["Vegetables", [b]],
    ]);
  });
  it("is empty without products", () => {
    expect(groupProducts([])).toEqual([]);
  });
});
