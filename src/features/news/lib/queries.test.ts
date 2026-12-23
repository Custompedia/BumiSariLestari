import { afterEach, describe, expect, it, vi } from "vitest";
import { NEWS } from "../data/news";
import { artikelFlowConfig } from "./artikel-flow";
import { getAllNews, getArticle, getLatestNews, getMoreNews, getMovedArticle, newsDate } from "./queries";

const og = { role: "HERO", url: "https://media.test/og.jpeg", width: 1600, height: 900, format: "jpeg" };
const item = (slug: string, day: string, extra = {}) => ({ slug, title: `T ${slug}`, excerpt: "E", datePublished: `${day}T01:30:00.000+07:00`, ogImage: og, ...extra });
const list = (items: unknown[], nextCursor: string | null = null) => Response.json({ contractVersion: "cms-article-content-api/v2", items, nextCursor });

function connect(...answers: Response[]) {
  vi.stubEnv("CMS_ARTICLES_API_URL", "https://api.test/");
  vi.stubEnv("CMS_ARTICLES_SITE_ID", "site_1");
  vi.stubEnv("CMS_ARTICLES_READ_KEY", "secret");
  const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
  answers.forEach((a) => fetch.mockResolvedValueOnce(a));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("example articles", () => {
  it("have unique slugs and YYYY-MM-DD dates", () => {
    const slugs = NEWS.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const a of NEWS) expect(a.date, a.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("fill in, newest first and labelled, while Artikel Flow is not connected", async () => {
    const newestFirst = NEWS.map((a) => a.date).sort().reverse();
    const shown = await getLatestNews(2, "id");
    expect(shown.map((a) => a.date)).toEqual(newestFirst.slice(0, 2));
    expect(shown.every((a) => a.example)).toBe(true);
    expect(NEWS.map((a) => a.title.id)).toContain(shown[0].title);
  });
});

describe("Artikel Flow", () => {
  it("reads every page with the key in the header and sorts by date", async () => {
    const fetch = connect(list([item("a", "2026-12-01"), item("b", "2026-12-20")], "b"), list([item("c", "2026-12-10")]));
    const shown = await getLatestNews(3, "en");
    expect(shown.map((a) => a.slug)).toEqual(["b", "c", "a"]);
    expect(shown[0]).toEqual({ slug: "b", date: "2026-12-20", cover: og.url, title: "T b", excerpt: "E" });
    expect(fetch.mock.calls.map((c) => c[0])).toEqual(["https://api.test/v2/sites/site_1/articles?locale=en", "https://api.test/v2/sites/site_1/articles?locale=en&cursor=b"]);
    expect(fetch.mock.calls[0][1].headers).toEqual({ "x-cms-read-key": "secret" });
  });
  it("prefers the widest 16:9 WebP as the cover", async () => {
    const webp = (width: number, height: number) => ({ role: "HERO", url: `https://media.test/${width}x${height}.webp`, width, height, format: "webp" });
    connect(list([item("a", "2026-12-01", { hero: { variants: [webp(640, 360), webp(1600, 900), webp(1800, 1800), webp(1280, 720)] } })]));
    expect((await getLatestNews(1, "en"))[0].cover).toBe("https://media.test/1600x900.webp");
  });
  it("takes the topic and the place in Artikel pilihan when Tech sends them", async () => {
    connect(list([item("a", "2026-12-01", { category: { name: "Pengiriman" }, featured: true, featuredRank: 2 }), item("b", "2026-11-01", { category: null, featured: false, featuredRank: null })]));
    const [a, b] = await getLatestNews(2, "id");
    expect([a.category, a.featured, b.category, b.featured]).toEqual(["Pengiriman", 2, undefined, undefined]);
  });
  it("shows no examples when connected without articles", async () => {
    connect(list([]));
    expect(await getLatestNews(3, "en")).toEqual([]);
  });
  it("throws on a live site so the last good page stays, but not during a build", async () => {
    vi.stubEnv("NODE_ENV", "production");
    connect(new Response("{}", { status: 503 }), new Response("{}", { status: 503 }));
    await expect(getLatestNews(3, "en")).rejects.toThrow("503");
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await getLatestNews(3, "en")).toEqual([]);
    expect(JSON.stringify(log.mock.calls)).not.toContain("secret");
  });
  it("needs all three variables", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(artikelFlowConfig({})).toBeNull();
    expect(warn).not.toHaveBeenCalled();
    expect(artikelFlowConfig({ CMS_ARTICLES_SITE_ID: "site_1" })).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe("getAllNews and getMoreNews", () => {
  it("lists every article, newest first", async () => {
    const dates = (await getAllNews("en")).map((a) => a.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(dates).toHaveLength(NEWS.length);
  });
  it("suggests other articles, never the current one", async () => {
    connect(list([item("a", "2026-12-03"), item("b", "2026-12-02"), item("c", "2026-12-01")]));
    expect((await getMoreNews("a", 2, "en")).map((a) => a.slug)).toEqual(["b", "c"]);
  });
});

describe("one article", () => {
  const answer = (extra = {}) =>
    Response.json({
      contractVersion: "cms-article-content-api/v2",
      article: { ...item("a", "2026-12-01"), metaTitle: "Meta", metaDescription: "Desc", directAnswer: "Lede", html: "<script>", sections: [], images: [], sources: [], alternates: [{ locale: "en", url: "https://bsl.test/en/news/a" }, { locale: "id", url: "https://bsl.test/id/news/satu" }, { locale: "x-default", url: "https://bsl.test/en/news/a" }], ...extra },
    });
  it("comes from the examples while Artikel Flow is not connected", async () => {
    const a = await getArticle("sorting-every-harvest-twice", "id");
    expect(a?.example).toBe(true);
    expect(a?.sections[0].blocks).toHaveLength(2);
    expect(a?.paths.en).toBe("/en/news/sorting-every-harvest-twice");
    expect(await getArticle("durian", "id")).toBeNull();
  });
  it("comes from Artikel Flow with its own address in each language", async () => {
    const fetch = connect(answer());
    const a = await getArticle("a", "en");
    expect(fetch.mock.calls[0][0]).toBe("https://api.test/v2/sites/site_1/articles/a?locale=en");
    expect(a).toMatchObject({ title: "T a", lede: "Lede", meta: { title: "Meta", description: "Desc", image: og.url }, paths: { en: "/en/news/a", id: "/id/news/satu" } });
    expect(JSON.stringify(a)).not.toContain("<script>");
  });
  it("is null once taken down, and a moved one has a new address", async () => {
    connect(new Response("{}", { status: 404 }), Response.json({ contractVersion: "cms-article-content-api/v2", items: [], nextCursor: null, redirects: [{ from: "https://bsl.test/en/news/old", status: 301, to: "https://bsl.test/en/news/new" }] }));
    expect(await getArticle("old", "en")).toBeNull();
    expect(await getMovedArticle("old", "en")).toBe("/en/news/new");
  });
  it("that is gone for good has no new address", async () => {
    connect(Response.json({ contractVersion: "cms-article-content-api/v2", items: [], nextCursor: null, redirects: [{ from: "/en/news/old", status: 410 }] }));
    expect(await getMovedArticle("old", "en")).toBeNull();
  });
});

describe("newsDate", () => {
  it("writes the date in each language", () => {
    expect(newsDate("2026-12-10", "en")).toBe("December 10, 2026");
    expect(newsDate("2026-12-10", "id")).toBe("10 Desember 2026");
  });
});
