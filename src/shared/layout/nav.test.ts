import { describe, expect, it } from "vitest";
import { playsLoader } from "./nav";

describe("playsLoader", () => {
  it.each([
    ["/en", "/en/about"],
    ["/en/about", "/en/products"],
    ["/id/products/kabocha", "/id/products"],
    ["/en/about", "/en"],
    ["/en/products/kabocha", "/en"],
    ["/en", "/id"],
    ["/id/about", "/en/about"],
    ["/en/products/kabocha", "/id/products/kabocha"],
  ])("%s to %s plays the loader", (from, to) => expect(playsLoader(from, to)).toBe(true));

  it.each([
    ["the page itself", "/en/about", "/en/about"],
    ["a detail page", "/en/products", "/en/products/kabocha"],
    ["a path without a language", "/en", "/api/inquiry"],
  ])("not for %s", (_, from, to) => expect(playsLoader(from, to)).toBe(false));
});
