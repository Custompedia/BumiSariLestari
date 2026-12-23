import { describe, expect, it } from "vitest";
import { opensMainPage } from "./nav";

describe("opensMainPage", () => {
  it.each([
    ["/en", "/en/about"],
    ["/en/about", "/en/products"],
    ["/id/products/kabocha", "/id/products"],
    ["/en/about", "/en"],
    ["/en/products/kabocha", "/en"],
  ])("%s to %s plays the loader", (from, to) => expect(opensMainPage(from, to)).toBe(true));

  it.each([
    ["the page itself", "/en/about", "/en/about"],
    ["the other language", "/en/about", "/id/about"],
    ["a detail page", "/en/products", "/en/products/kabocha"],
    ["home in the other language", "/en", "/id"],
  ])("not for %s", (_, from, to) => expect(opensMainPage(from, to)).toBe(false));
});
