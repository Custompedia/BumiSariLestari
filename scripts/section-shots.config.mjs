/*
 * Where each section of cms/pages.ts is on the website: the page, a selector to scroll to, how many screens further,
 * and optionally a part of the screen (`clip`) or something to press first (`click`). `keepBars` keeps the header.
 */
const on = (path) => (at, move, more) => ({ path, at, move, ...more });
const home = on("");
const about = on("/about");
const products = on("/products");
const news = on("/news");
const contact = on("/contact");

export const SHOTS = {
  home: {
    pembuka: home(),
    "siapa-kami": home(".who-intro", 0.12),
    "hasil-panen": home(".harvest-intro", 0),
    mutu: home(".quality-opening", 0.8),
    "angka-mutu": home(".quality-overview", 0.2),
    "cara-kerja": home("#the-journey", 0),
    berita: home(".news-live", 0.2),
  },
  about: {
    pembuka: about(),
    tim: about(".crew-scene", 0),
    petani: about("#farmers header", -0.1),
    angka: about("#farmers dl", -0.35),
    "cara-kerja": about(".stage-scene", 0.6),
    langkah: about(".sheets-scene", 0.4),
    mutu: about(".quality-cold", 0),
    peta: about("#markets", 0.4),
    tujuan: about("section:has(.goals-text)", 0.2),
  },
  products: {
    unggulan: products(),
    fruits: products("#fruits", 0.05),
    tubers: products("#tubers", 0.05),
    vegetables: products("#vegetables", 0),
    tabel: products("#tubers ul", -0.3),
  },
  news: {
    daftar: news(),
    artikel: news(undefined, 0, { click: 'main a[href*="/news/"]:has(img), main a[href*="/news/"]' }),
  },
  contact: {
    pembuka: contact(undefined, 0, { clip: { x: 0, y: 60, width: 800, height: 500 } }),
    form: contact(),
    lokasi: contact("section:has(.place-title)", 0.12),
  },
  site: {
    kontak: contact(undefined, 0, { clip: { x: 0, y: 500, width: 480, height: 300 } }),
    katalog: home(undefined, 0, { clip: { x: 800, y: 0, width: 480, height: 300 }, keepBars: true }),
    tombol: home(undefined, 0, { click: "text=/minta penawaran/i" }),
    menu: home(undefined, 0, { clip: { x: 320, y: 0, width: 640, height: 400 }, keepBars: true }),
    footer: home("footer", 0.9),
  },
  certificates: { daftar: about("#certificates", 0.1) },
};
