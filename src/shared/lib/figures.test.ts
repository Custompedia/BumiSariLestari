import { describe, expect, it } from "vitest";
import { localizeFigures, type Figure } from "./figures";

const FIGS: Figure[] = [
  { id: "stages", value: "2×", label: { en: "Hand-sorting stages", id: "Tahap sortir manual" } },
  { id: "shelf", value: { en: "00 days", id: "00 hari" }, label: { en: "Shelf life", id: "Daya simpan" }, note: { en: "n", id: "c" }, placeholder: true },
];

describe("localizeFigures", () => {
  it("resolves values, labels and notes for the locale", () => {
    expect(localizeFigures(FIGS, "id")).toEqual([
      { id: "stages", value: "2×", label: "Tahap sortir manual", note: undefined, placeholder: undefined },
      { id: "shelf", value: "00 hari", label: "Daya simpan", note: "c", placeholder: true },
    ]);
  });
});
