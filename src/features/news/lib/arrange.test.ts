import { describe, expect, it } from "vitest";
import { NEWS } from "../data/news";
import { arrangeNews } from "./arrange";

const teaser = (slug: string, featured?: number) => ({ slug, date: "2026-12-01", cover: "", title: slug, excerpt: "", featured });
const slugs = (...articles: ReturnType<typeof teaser>[]) => {
  const { cover, flagship, feature, latest } = arrangeNews(articles);
  return [cover?.slug, flagship.map((a) => a.slug).join(""), feature?.slug, latest.map((a) => a.slug).join("")];
};

describe("arrangeNews", () => {
  it("opens with the chosen articles in their order", () => {
    expect(slugs(teaser("a"), teaser("b", 2), teaser("c"), teaser("d", 1), teaser("e"))).toEqual(["d", "b", "a", "ce"]);
  });
  it("puts the newest article on the cover when none is chosen", () => {
    expect(slugs(teaser("a"), teaser("b"), teaser("c"), teaser("d"))).toEqual(["a", "", "b", "cd"]);
  });
  it("lists a chosen article beyond the fifth with the others", () => {
    expect(slugs(...[1, 2, 3, 4, 5, 6].map((n) => teaser(`${n}`, n)))).toEqual(["1", "2345", undefined, "6"]);
  });
  it("gives no article its own screen when there are only a few", () => {
    expect(slugs(teaser("a"), teaser("b"), teaser("c"))).toEqual(["a", "", undefined, "bc"]);
    expect(slugs(teaser("a"))).toEqual(["a", "", undefined, ""]);
    expect(slugs()).toEqual([undefined, "", undefined, ""]);
  });
  it("shows every example article once", () => {
    const { cover, flagship, feature, latest } = arrangeNews(NEWS.map((a) => teaser(a.slug, a.featured)));
    const shown = [cover, ...flagship, feature, ...latest].map((a) => a?.slug);
    expect([...shown].sort()).toEqual(NEWS.map((a) => a.slug).sort());
  });
});
