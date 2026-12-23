import { describe, expect, it } from "vitest";
import en from "@/shared/i18n/dictionaries/en.json";
import id from "@/shared/i18n/dictionaries/id.json";
import { priceText } from "./price";

describe("priceText", () => {
  it("shows a starting price when there is only a minimum", () => {
    expect(priceText({ currency: "USD", incoterm: "FOB", min: 1.2, unit: "kg" }, "en", en.products.price)).toBe("FOB from USD 1.20/kg");
  });
  it("shows a range when there is a maximum", () => {
    expect(priceText({ currency: "USD", incoterm: "FOB", min: 1.2, max: 1.5, unit: "kg" }, "en", en.products.price)).toBe("FOB USD 1.20–1.50/kg");
  });
  it("uses Indonesian decimals and unit names", () => {
    expect(priceText({ currency: "USD", incoterm: "CIF", min: 12, max: 14.5, unit: "box" }, "id", id.products.price)).toBe("CIF USD 12,00–14,50/boks");
  });
  it("asks for a quotation when the product has no price", () => {
    expect(priceText(undefined, "en", en.products.price)).toBe("Price on request");
    expect(priceText(undefined, "id", id.products.price)).toBe("Harga melalui penawaran");
  });
});
