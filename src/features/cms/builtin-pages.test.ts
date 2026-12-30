import { describe, expect, it } from "vitest";
import { COUNTRIES } from "@cms/countries";
import { PAGE_KEYS, fieldsOf, pageIssues, photoLabel } from "@cms/pages";
import { asPage } from "@/shared/cms/shape";
import { pageContent } from "@/shared/cms/page-content";
import { NO_CMS, type Snapshot } from "@/shared/cms/types";
import { PHOTOS } from "@/shared/config/photos";
import { contactOf } from "@/shared/contact/contact";
import en from "@/shared/i18n/dictionaries/en.json";
import id from "@/shared/i18n/dictionaries/id.json";
import { withTexts } from "@/shared/i18n/with-texts";
import { editedFigures } from "@/shared/lib/figures";
import { foundedOf } from "@/features/about/data/company";
import { SCALE_FIGURES } from "@/features/about/data/figures";
import { principlesOf } from "@/features/about/data/principles";
import { stageMedia } from "@/features/about/data/stage-media";
import { stagesOf, stepsOf } from "@/features/export-process";
import { MARKETS, marketsOf } from "@/features/markets/data/markets";
import { MAP, project } from "@/features/markets/lib/projection";
import { categoryPhotos, categoryText } from "@/features/products/data/categories";
import { CERTIFICATES, QUALITY_FIGURES, certificatesOf } from "@/features/quality";
import { builtInPages } from "./builtin-pages";

const pages = builtInPages();
/** As after the seed: every photo is in the library, with its path as the id. */
const media = Object.fromEntries(Object.values(PHOTOS).map((p) => [p.src, { w: 2400, h: 1600, c: "#2c6b4a", s: [640, 1080, 1600, 2400] }]));
const seeded: Snapshot = { products: null, pages, media };

describe("the content that ships with the site", () => {
  it.each(PAGE_KEYS)("%s can be published as it is, and nothing is longer than its field allows", (key) => {
    expect(pageIssues(key, pages[key])).toEqual([]);
    for (const { field: f } of fieldsOf(key)) {
      if (f.kind === "text") for (const text of Object.values(pages[key].text[f.key])) expect(text.length, f.key).toBeLessThanOrEqual(f.max);
      if (f.kind === "line") expect(pages[key].lines[f.key].length, f.key).toBeLessThanOrEqual(f.max);
    }
  });

  it("uses every text, photo and setting on one page only", () => {
    const names = PAGE_KEYS.flatMap((key) => fieldsOf(key).map(({ field }) => `${field.kind} ${field.key}`));
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });

  it("has a field for every photo of the site", () => {
    const fields = PAGE_KEYS.flatMap((key) => fieldsOf(key).flatMap(({ field }) => (field.kind === "photo" ? [field.key] : [])));
    expect(fields.sort()).toEqual(Object.keys(PHOTOS).sort());
  });

  it("looks the same from the CMS as from the code", () => {
    const [cms, code] = [pageContent(seeded), pageContent(NO_CMS)];
    expect(withTexts(en, cms.texts, "en")).toEqual(en);
    expect(withTexts(id, cms.texts, "id")).toEqual(id);
    for (const of of [contactOf, foundedOf, marketsOf, certificatesOf]) expect(of(cms)).toEqual(of(code));
    for (const figures of [SCALE_FIGURES, QUALITY_FIGURES]) expect(editedFigures(cms, figures)).toEqual(editedFigures(code, figures));
    for (const category of ["fruits", "vegetables", "tubers"] as const) expect(categoryText(cms, category)).toEqual(categoryText(code, category));
    const words = (items: readonly { title: unknown; text: unknown; placeholder?: boolean }[]) => items.map(({ title, text, placeholder }) => ({ title, text, placeholder }));
    expect(words(principlesOf(cms))).toEqual(words(principlesOf(code)));
    expect(words(stagesOf(cms))).toEqual(words(stagesOf(code)));
    expect(words(stepsOf(cms).steps)).toEqual(words(stepsOf(code).steps));
    expect(stepsOf(cms).placeholder).toBe(stepsOf(code).placeholder);
  });
});

describe("pageContent", () => {
  const live = (page: Snapshot["pages"], files = media): Snapshot => ({ products: null, pages: page, media: files });

  it("takes a photo from the library with its focal point", () => {
    const { src, focus } = pageContent(seeded).photo("about.crew");
    expect(src).toMatchObject({ w: 2400 });
    expect(focus).toBe(PHOTOS["about.crew"].focus);
    expect(categoryPhotos(pageContent(seeded), "tubers")).toHaveLength(3);
    expect(stageMedia(pageContent(seeded), "packing").focus).toBe(PHOTOS["about.work.packing"].focus);
  });

  it("falls back on the photo in the code when the file is gone", () => {
    expect(pageContent(live({ about: pages.about }, {})).photo("about.crew")).toEqual(PHOTOS["about.crew"]);
  });

  it("keeps what is in the code for a field the published page does not have", () => {
    const home = asPage({ text: { "home.land.title": { en: "New", id: "Baru" }, "home.land.lede": "broken" }, photos: { "home.hero": { id: "x" } } })!;
    const content = pageContent(live({ home }));
    const texts = withTexts(id, content.texts, "id");
    expect(texts.home.land.title).toBe("Baru");
    expect(texts.home.land.lede).toBe(id.home.land.lede);
    expect(texts.nav).toEqual(id.nav);
    expect(id.home.land.title).not.toBe("Baru");
    expect(content.photo("home.hero")).toEqual(PHOTOS["home.hero"]);
    expect(content.markets).toBeUndefined();
    expect(marketsOf(content)).toHaveLength(MARKETS.length);
  });

  it("shows an empty list as empty, and a PDF by its address", () => {
    expect(certificatesOf(pageContent(live({ certificates: { ...pages.certificates, certificates: [] } })))).toEqual([]);
    const [first] = CERTIFICATES;
    const iso = { ...pages.certificates, certificates: [{ ...first, file: { file: "iso-abc123", name: "ISO.pdf" }, unconfirmed: false }] };
    expect(certificatesOf(pageContent(live({ certificates: iso })))).toEqual([{ name: first.name, href: "/media/iso-abc123.pdf", placeholder: false }]);
    expect(contactOf(pageContent(live({ site: { ...pages.site, files: { catalogue: { file: "cat-1", name: "Katalog.pdf" } } } }))).catalogue).toBe("/media/cat-1.pdf");
  });
});

describe("photoLabel", () => {
  it("names a photo by where it is", () => {
    expect(photoLabel("home", "home.quality.panel.proof")).toBe("Mutu dan pemeriksaan, Panel 3 — sertifikat: Foto");
  });
});

describe("countries", () => {
  it("are all inside the map, once each", () => {
    expect(new Set(COUNTRIES.map((c) => c.code)).size).toBe(COUNTRIES.length);
    for (const c of COUNTRIES) {
      const { x, y } = project(c.at);
      expect(x > 0 && x < MAP.width && y > 0 && y < MAP.height, c.code).toBe(true);
    }
  });
});
