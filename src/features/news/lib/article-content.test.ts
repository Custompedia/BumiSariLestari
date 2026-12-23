import { describe, expect, it } from "vitest";
import { pathOf, safeHref, toSections, toText } from "./article-content";

describe("toText", () => {
  const text = "See our products and prices.";
  it("cuts the text at its links", () => {
    expect(toText({ text, spans: [{ kind: "LINK", start: 8, end: 16, anchoredPhrase: "products", href: "/en/products" }] })).toEqual([{ text: "See our " }, { text: "products", href: "/en/products", nofollow: undefined }, { text: " and prices." }]);
  });
  it("ignores citations and spans that do not match their phrase", () => {
    expect(toText({ text, spans: [{ kind: "CITATION", start: 0, end: 3, anchoredPhrase: "See" }, { kind: "LINK", start: 1, end: 4, anchoredPhrase: "nope", href: "/x" }] })).toEqual([{ text }]);
  });
  it("keeps a dangerous link as plain text", () => {
    expect(toText({ text: "go", spans: [{ kind: "LINK", start: 0, end: 2, anchoredPhrase: "go", href: "javascript:alert(1)" }] })[0].href).toBeUndefined();
  });
});

describe("safeHref and pathOf", () => {
  it("lets web, mail and on-site addresses through, not //elsewhere", () => {
    expect(["https://a.test", "mailto:a@b.test", "/en", "#x"].map(safeHref)).toEqual(["https://a.test", "mailto:a@b.test", "/en", "#x"]);
    expect(safeHref("//evil.test")).toBeUndefined();
  });
  it("reads the path of an address", () => {
    expect([pathOf("https://bsl.test/en/news/a/"), pathOf("/id/news/b"), pathOf("https://bsl.test/")]).toEqual(["/en/news/a", "/id/news/b", "/"]);
  });
});

describe("toSections", () => {
  it("finds the picture of an image block and leaves unknown ones out", () => {
    const variant = (width: number) => ({ role: "IN_BODY", url: `https://m.test/${width}.webp`, width, height: width / 2, format: "webp" });
    const [section] = toSections({
      images: [{ slotId: "one", alt: "Alt", caption: "", variants: [variant(1200), variant(600)] }],
      sections: [{ anchorId: "s", heading: "H", headingLevel: 2, blocks: [{ kind: "IMAGE", slotId: "one" }, { kind: "IMAGE", slotId: "two" }] }],
    });
    expect(section.blocks).toEqual([{ kind: "image", src: "https://m.test/1200.webp", srcSet: "https://m.test/600.webp 600w, https://m.test/1200.webp 1200w", width: 1200, height: 600, alt: "Alt", caption: undefined }]);
  });
});
