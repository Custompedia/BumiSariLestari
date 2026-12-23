import { describe, expect, it } from "vitest";
import { languageAlternates, pageMetadata, pagePath } from "./page-metadata";

describe("pagePath", () => {
  it("builds locale paths", () => {
    expect(pagePath("en", "")).toBe("/en");
    expect(pagePath("id", "about")).toBe("/id/about");
  });
});

describe("languageAlternates", () => {
  it("lists every locale plus x-default", () => {
    expect(languageAlternates("products")).toEqual({ en: "/en/products", id: "/id/products", "x-default": "/en/products" });
  });
});

describe("pageMetadata", () => {
  it("sets canonical and Open Graph locale", () => {
    const m = pageMetadata({ lang: "id", page: "about", title: "T", description: "D" });
    expect(m.alternates?.canonical).toBe("/id/about");
    expect(m.openGraph).toMatchObject({ locale: "id_ID", alternateLocale: ["en_US"], url: "/id/about" });
  });
});
